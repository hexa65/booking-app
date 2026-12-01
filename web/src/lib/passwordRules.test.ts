import { describe, expect, it } from "vitest";
import { isStrongPassword, passwordRules } from "./passwordRules";

describe("passwordRules (web copy)", () => {
  it("accepts a strong password and rejects each missing part", () => {
    expect(isStrongPassword("Demo-Pass-2026")).toBe(true);
    for (const p of ["", "abcdefgh1!", "ABCDEFGH1!", "Abcdefgh!", "Abcdefgh1", "Ab1!", "Abcdefg 1"]) expect(isStrongPassword(p)).toBe(false);
  });
  it("lists five rules", () => { expect(passwordRules("x")).toHaveLength(5); });
});
