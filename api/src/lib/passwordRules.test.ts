import { describe, expect, it } from "vitest";
import { isStrongPassword, passwordRules } from "./passwordRules.js";

const unmet = (p: string) => passwordRules(p).filter((r) => !r.met).map((r) => r.id);

describe("passwordRules", () => {
  it("accepts a password with all five things", () => {
    expect(isStrongPassword("Demo-Pass-2026")).toBe(true);
    expect(isStrongPassword("Aa1!aaaa")).toBe(true);
  });
  it("names exactly what is missing", () => {
    expect(unmet("")).toEqual(["length", "lower", "upper", "number", "symbol"]);
    expect(unmet("abcdefgh")).toEqual(["upper", "number", "symbol"]);
    expect(unmet("ABCDEFGH1!")).toEqual(["lower"]);
    expect(unmet("Abcdefg1!")).toEqual([]);
    expect(unmet("Abcdefgh!")).toEqual(["number"]);
    expect(unmet("Abcdefgh1")).toEqual(["symbol"]);
    expect(unmet("Ab1!")).toEqual(["length"]);
  });
  it("counts 8 characters as long enough and 7 as too short", () => {
    expect(unmet("Aa1!aaaa")).toEqual([]);
    expect(unmet("Aa1!aaa")).toEqual(["length"]);
  });
  it("does not count a space as a symbol", () => {
    expect(unmet("Abcdefg 1")).toEqual(["symbol"]);
  });
  it("counts any non-letter, non-number character as a symbol", () => {
    for (const s of ["!", "@", "#", "$", "%", "^", "&", "*", "-", "_", ".", "₦", "~"]) expect(unmet(`Abcdefg1${s}`)).toEqual([]);
  });
});
