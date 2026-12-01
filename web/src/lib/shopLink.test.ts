import { describe, expect, it } from "vitest";
import { parseShopSlug } from "./shopLink";

describe("parseShopSlug", () => {
  it("accepts the short name", () => { expect(parseShopSlug("crown-cuts")).toBe("crown-cuts"); });
  it("ignores capitals and spaces around it", () => { expect(parseShopSlug("  Crown-Cuts ")).toBe("crown-cuts"); });
  it("reads a full link", () => { expect(parseShopSlug("https://chairly.example.com/b/crown-cuts")).toBe("crown-cuts"); });
  it("reads a link with a booking step, query or trailing slash", () => {
    expect(parseShopSlug("https://x.test/b/crown-cuts/book?service=1")).toBe("crown-cuts");
    expect(parseShopSlug("x.test/b/crown-cuts/")).toBe("crown-cuts");
    expect(parseShopSlug("/b/crown-cuts#top")).toBe("crown-cuts");
  });
  it("keeps numbers and dashes", () => { expect(parseShopSlug("tunde-cuts-2")).toBe("tunde-cuts-2"); });
  it("rejects empty, spaces inside, odd characters and bad dashes", () => {
    expect(parseShopSlug("")).toBeNull();
    expect(parseShopSlug("   ")).toBeNull();
    expect(parseShopSlug("crown cuts")).toBeNull();
    expect(parseShopSlug("crown_cuts")).toBeNull();
    expect(parseShopSlug("-crown")).toBeNull();
    expect(parseShopSlug("crown--cuts")).toBeNull();
    expect(parseShopSlug("https://x.test/b/")).toBeNull();
  });
  it("never returns anything but a slug, even for a link to another site", () => {
    expect(parseShopSlug("https://evil.test/login")).toBeNull();
    expect(parseShopSlug("javascript:alert(1)")).toBeNull();
  });
  it("rejects names longer than 50 characters", () => { expect(parseShopSlug("a".repeat(51))).toBeNull(); });
});
