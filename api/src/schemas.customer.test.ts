import { describe, expect, it } from "vitest";
import { customerRegisterSchema, publicBookingSchema, queueJoinSchema } from "./schemas.js";

const ok = { name: "Ada Nwankwo", phone: "0801 234 5678", email: "Ada@Example.com", password: "Test-Pass-1", consent: true };
describe("customer schemas", () => {
  it("normalises phone and email", () => {
    const r = customerRegisterSchema.safeParse(ok);
    expect(r.success).toBe(true);
    if (r.success) { expect(r.data.phone).toBe("+2348012345678"); expect(r.data.email).toBe("ada@example.com"); }
  });
  it("needs consent, a real name, a valid phone and a strong password", () => {
    expect(customerRegisterSchema.safeParse({ ...ok, consent: false }).success).toBe(false);
    expect(customerRegisterSchema.safeParse({ ...ok, name: "A" }).success).toBe(false);
    expect(customerRegisterSchema.safeParse({ ...ok, phone: "abc" }).success).toBe(false);
    for (const password of ["1234567", "12345678", "abcdefgh1!", "ABCDEFGH1!", "Abcdefgh!", "Abcdefgh1"]) expect(customerRegisterSchema.safeParse({ ...ok, password }).success).toBe(false);
  });
  it("booking and queue bodies carry no name or phone", () => {
    const b = publicBookingSchema.safeParse({ serviceId: 1, staffId: null, date: "2026-11-30", startTime: "10:00", name: "Fake", phone: "0801" });
    expect(b.success).toBe(true);
    if (b.success) { expect("name" in b.data).toBe(false); expect("phone" in b.data).toBe(false); }
    expect(queueJoinSchema.safeParse({ serviceId: 2 }).success).toBe(true);
  });
});
