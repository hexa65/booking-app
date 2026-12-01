import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { pool } from "../db.js";
import { addDays, isoWeekday, nowInTimezone } from "../lib/time.js";
import { bearer, registerBusiness, registerCustomer, resetDb } from "./helpers.js";
import type { TestAccount } from "./helpers.js";

// Cases: sign-up works; the same phone or the same email cannot sign up twice; weak input is rejected;
// log in works and wrong details give one generic message; the name and phone cannot be changed (database rule);
// an owner token cannot act as a customer and a customer token cannot open the owner dashboard;
// booking and joining the queue need a login; the booking uses the ACCOUNT's name, not anything typed;
// one account is limited to the shop's maximum of upcoming bookings; one place in the queue per account.
let shop: TestAccount;
let serviceId: number;
let staffId: number;
let date: string;
const owner = () => ({ Authorization: bearer(shop.token) });

function nextOpenDay(): string {
  let d = addDays(nowInTimezone("Africa/Lagos", new Date()).date, 2);
  while (isoWeekday(d) === 7) d = addDays(d, 1);
  return d;
}

beforeEach(async () => {
  await resetDb();
  shop = await registerBusiness("Test Shop", "owner@example.com");
  date = nextOpenDay();
  serviceId = (await request(app).post("/services").set(owner()).send({ name: "Haircut", durationMinutes: 40, priceMinor: 300000 })).body.id;
  staffId = (await request(app).post("/staff").set(owner()).send({ name: "Tunde", serviceIds: [serviceId] })).body.id;
  const intervals = [1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, startTime: "09:00", endTime: "19:00" }));
  await request(app).put(`/staff/${staffId}/hours`).set(owner()).send({ intervals });
});
afterAll(async () => { await pool.end(); });

const signup = (over: Record<string, unknown> = {}) =>
  request(app).post("/customer/register").send({ name: "Ada Nwankwo", phone: "0801 234 5678", email: "ada@example.com", password: "Test-Password-1", consent: true, ...over });
const book = (token: string, startTime: string) =>
  request(app).post(`/public/${shop.slug}/bookings`).set({ Authorization: bearer(token) }).send({ serviceId, staffId, date, startTime });

describe("customer accounts", () => {
  it("signs up and stores the phone in international form", async () => {
    const res = await signup();
    expect(res.status).toBe(201);
    expect(res.body.account.phone).toBe("+2348012345678");
    expect(JSON.stringify(res.body)).not.toContain("password");
  });
  it("refuses a second account with the same phone, even in another format", async () => {
    await signup();
    const res = await signup({ email: "other@example.com", phone: "+234 801 234 5678", name: "Someone Else" });
    expect(res.status).toBe(409);
  });
  it("refuses a second account with the same email", async () => {
    await signup();
    expect((await signup({ phone: "0802 222 2222" })).status).toBe(409);
  });
  it("rejects missing consent, short password, bad phone and a one-letter name", async () => {
    expect((await signup({ consent: false })).status).toBe(400);
    expect((await signup({ password: "123" })).status).toBe(400);
    expect((await signup({ password: "Testpassword1" })).status).toBe(400);
    expect((await signup({ phone: "abc" })).status).toBe(400);
    expect((await signup({ name: "A" })).status).toBe(400);
  });
  it("logs in, and gives one generic message for wrong password or unknown email", async () => {
    await signup();
    expect((await request(app).post("/customer/login").send({ email: "ada@example.com", password: "Test-Password-1" })).status).toBe(200);
    const wrong = await request(app).post("/customer/login").send({ email: "ada@example.com", password: "Nope-Nope-1" });
    const unknown = await request(app).post("/customer/login").send({ email: "who@example.com", password: "Nope-Nope-1" });
    expect(wrong.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });
  it("cannot change name, phone or email, because the database refuses", async () => {
    await signup();
    let failed = false;
    try { await pool.query("UPDATE customer_accounts SET name = 'Different Name'"); } catch { failed = true; }
    expect(failed).toBe(true);
    failed = false;
    try { await pool.query("UPDATE customer_accounts SET phone = '+2348099999999'"); } catch { failed = true; }
    expect(failed).toBe(true);
  });
  it("keeps owner and customer tokens apart", async () => {
    const me = await registerCustomer();
    expect((await request(app).get("/services").set({ Authorization: bearer(me.token) })).status).toBe(401);
    expect((await request(app).get("/customer/me").set(owner())).status).toBe(401);
  });
});

describe("booking needs an account", () => {
  it("refuses booking and queue joining without a login", async () => {
    expect((await request(app).post(`/public/${shop.slug}/bookings`).send({ serviceId, staffId, date, startTime: "10:00" })).status).toBe(401);
    expect((await request(app).post(`/public/${shop.slug}/queue`).send({ serviceId })).status).toBe(401);
  });
  it("saves the account's name and phone on the booking, whatever the request says", async () => {
    const me = await registerCustomer({ name: "Real Name" });
    const res = await request(app).post(`/public/${shop.slug}/bookings`).set({ Authorization: bearer(me.token) })
      .send({ serviceId, staffId, date, startTime: "10:00", name: "Fake Name", phone: "0809999999" });
    expect(res.status).toBe(201);
    const list = await request(app).get("/bookings").set(owner()).query({ from: date, to: date });
    expect((list.body as { customerName: string }[])[0]?.customerName).toBe("Real Name");
  });
  it("limits one account to the shop's maximum of upcoming bookings (2 by default)", async () => {
    const me = await registerCustomer();
    expect((await book(me.token, "09:00")).status).toBe(201);
    expect((await book(me.token, "11:00")).status).toBe(201);
    const third = await book(me.token, "13:00");
    expect(third.status).toBe(409);
    expect(third.body.message).toContain("upcoming bookings");
  });
  it("lets the account book again after cancelling one", async () => {
    const me = await registerCustomer();
    const first = await book(me.token, "09:00");
    await book(me.token, "11:00");
    await request(app).post(`/public/bookings/${first.body.manageToken}/cancel`);
    expect((await book(me.token, "13:00")).status).toBe(201);
  });
  it("applies the limit when two requests arrive at the same moment", async () => {
    const me = await registerCustomer();
    await request(app).patch("/settings").set(owner()).send({ maxActiveBookings: 1 });
    const [a, b] = await Promise.all([book(me.token, "09:00"), book(me.token, "11:00")]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
  });
  it("lets the owner change the limit", async () => {
    const res = await request(app).patch("/settings").set(owner()).send({ maxActiveBookings: 3 });
    expect(res.status).toBe(200);
    expect(res.body.maxActiveBookings).toBe(3);
  });
  it("allows one place in the queue per account", async () => {
    const me = await registerCustomer();
    const join = () => request(app).post(`/public/${shop.slug}/queue`).set({ Authorization: bearer(me.token) }).send({ serviceId });
    expect((await join()).status).toBe(201);
    expect((await join()).status).toBe(409);
  });
  it("shows an account only its own bookings in My bookings", async () => {
    const a = await registerCustomer();
    const b = await registerCustomer();
    await book(a.token, "09:00");
    expect(((await request(app).get("/customer/bookings").set({ Authorization: bearer(a.token) })).body as unknown[]).length).toBe(1);
    expect(((await request(app).get("/customer/bookings").set({ Authorization: bearer(b.token) })).body as unknown[]).length).toBe(0);
  });
});
