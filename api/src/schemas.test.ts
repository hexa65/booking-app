import { describe, expect, it } from "vitest";
import { createServiceSchema, loginSchema, registerSchema, updateServiceSchema } from "./schemas.js";

describe("schemas", () => {
  it("normalises the email", () => {
    const r = registerSchema.safeParse({ businessName: "Crown", email: "  A@Example.COM ", password: "Test-Pass-1" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("a@example.com");
  });
  it("rejects weak passwords and bad emails", () => {
    const weak = (password: string) => registerSchema.safeParse({ businessName: "Crown", email: "a@b.co", password }).success;
    for (const p of ["1234567", "12345678", "abcdefgh", "ABCDEFGH", "Abcdefgh", "Abcdefg1", "abcdefg1!", "ABCDEFG1!", "Aa1!aaa"]) expect(weak(p)).toBe(false);
    expect(weak("Aa1!aaaa")).toBe(true);
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
  });
  it("says which password rules are missing", () => {
    const r = registerSchema.safeParse({ businessName: "Crown", email: "a@b.co", password: "abcdefgh" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0]?.message).toBe("Password needs: an uppercase letter, a number, a symbol (! @ # $ % - _ and so on).");
  });
  it("accepts a valid service and rejects bad ones", () => {
    expect(createServiceSchema.safeParse({ name: "Haircut", durationMinutes: 40, priceMinor: 300000 }).success).toBe(true);
    expect(createServiceSchema.safeParse({ name: "Haircut", durationMinutes: 40.5, priceMinor: 300000 }).success).toBe(false);
    expect(createServiceSchema.safeParse({ name: "Haircut", durationMinutes: 40, priceMinor: -1 }).success).toBe(false);
    expect(createServiceSchema.safeParse({ name: "", durationMinutes: 40, priceMinor: 1 }).success).toBe(false);
    expect(createServiceSchema.safeParse({ name: "H", durationMinutes: 40, priceMinor: 3000000000 }).success).toBe(false);
  });
  it("allows partial updates but not empty ones", () => {
    expect(updateServiceSchema.safeParse({ active: false }).success).toBe(true);
    expect(updateServiceSchema.safeParse({}).success).toBe(false);
  });
  it("strips unknown keys such as businessId", () => {
    const r = createServiceSchema.safeParse({ name: "X", durationMinutes: 20, priceMinor: 1, businessId: 7 });
    expect(r.success).toBe(true);
    if (r.success) expect("businessId" in r.data).toBe(false);
  });
});
