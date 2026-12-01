/** After logging in we go back to where the customer was. Only paths on THIS site are allowed. */
export function safeNext(value: string | null, fallback = "/account"): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://") || value.includes("\\")) return fallback;
  return value;
}
