import { describe, expect, it } from "vitest";
import { safeNext } from "./nextPath";
describe("safeNext", () => {
  it("allows paths on this site", () => { expect(safeNext("/b/crown-cuts/book?service=1")).toBe("/b/crown-cuts/book?service=1"); });
  it("falls back when empty", () => { expect(safeNext(null)).toBe("/account"); expect(safeNext("")).toBe("/account"); });
  it("refuses other sites", () => {
    expect(safeNext("https://evil.test")).toBe("/account");
    expect(safeNext("//evil.test")).toBe("/account");
    expect(safeNext("/\\evil.test")).toBe("/account");
    expect(safeNext("javascript:alert(1)")).toBe("/account");
  });
});
