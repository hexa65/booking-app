import request from "supertest";
import { app } from "../app.js";
import { pool } from "../db.js";

/** Wipes every table. Only ever runs against the TEST database branch (see .env.test). */
export async function resetDb(): Promise<void> {
  await pool.query("TRUNCATE customer_accounts, events, queue_entries, bookings, customers, time_off, working_hours, staff_services, services, staff, users, businesses RESTART IDENTITY CASCADE");
}

export interface TestAccount { token: string; businessId: number; slug: string; }

export async function registerBusiness(businessName: string, email: string, password = "Test-Password-1"): Promise<TestAccount> {
  const res = await request(app).post("/auth/register").send({ businessName, email, password });
  if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  const body = res.body as { token: string; user: { businessId: number; businessSlug: string } };
  return { token: body.token, businessId: body.user.businessId, slug: body.user.businessSlug };
}

export const bearer = (token: string): string => `Bearer ${token}`;

let customerCounter = 0;
/** Creates a customer account and returns its token. Each call makes a new unique person. */
export async function registerCustomer(overrides: { name?: string; phone?: string; email?: string } = {}): Promise<{ token: string; phone: string; name: string }> {
  customerCounter++;
  const phone = overrides.phone ?? `0803${String(1000000 + customerCounter)}`;
  const name = overrides.name ?? `Customer ${customerCounter}`;
  const res = await request(app).post("/customer/register").send({
    name, phone, email: overrides.email ?? `customer${customerCounter}@example.com`, password: "Test-Password-1", consent: true,
  });
  if (res.status !== 201) throw new Error(`customer register failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: (res.body as { token: string }).token, phone, name };
}
