const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Turns what a customer typed into a shop's short name (slug), or null if it does not look like one.
 * Accepts: "crown-cuts", "https://chairly.app/b/crown-cuts", "chairly.app/b/crown-cuts/book?service=1", "/b/crown-cuts".
 * It only ever returns the slug, so a pasted link to another website can never send the customer off-site.
 */
export function parseShopSlug(input: string): string | null {
  const text = input.trim();
  if (text === "") return null;
  const marker = text.toLowerCase().indexOf("/b/");
  const candidate = marker === -1 ? text : text.slice(marker + 3).split(/[/?#]/)[0] ?? "";
  const slug = candidate.trim().toLowerCase();
  return slug.length > 0 && slug.length <= 50 && SLUG.test(slug) ? slug : null;
}
