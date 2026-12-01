import axios, { isAxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";

const baseURL = import.meta.env.VITE_API_URL;
if (!baseURL) throw new Error("VITE_API_URL is missing. Copy .env.example to .env.");

function makeStore(key: string) {
  return {
    get(): string | null { try { return localStorage.getItem(key); } catch { return null; } },
    set(token: string): void { try { localStorage.setItem(key, token); } catch { /* storage blocked: they will log in again next visit */ } },
    clear(): void { try { localStorage.removeItem(key); } catch { /* nothing to clear */ } },
  };
}
export const tokenStore = makeStore("chairly_token");                 // shop owner
export const customerTokenStore = makeStore("chairly_customer_token"); // customer

// 60 seconds: a sleeping free-tier server can need that long to wake up.
export const api = axios.create({ baseURL, timeout: 60_000 });

/** Customer calls use the customer's token. Everything else uses the owner's. */
function isCustomerCall(config: { url?: string; method?: string } | undefined): boolean {
  const url = config?.url ?? "";
  if (url.startsWith("/customer")) return true;
  return (config?.method ?? "get").toLowerCase() === "post" && /^\/public\/[^/]+\/(bookings|queue)$/.test(url);
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = isCustomerCall(config) ? customerTokenStore.get() : tokenStore.get();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      if (isCustomerCall(error.config)) {
        if (customerTokenStore.get() !== null) { // an expired or invalid customer login
          customerTokenStore.clear();
          const here = window.location.pathname + window.location.search;
          if (!window.location.pathname.startsWith("/account/login")) window.location.assign(`/account/login?next=${encodeURIComponent(here)}`);
        }
      } else if (tokenStore.get() !== null) {
        tokenStore.clear();
        if (!window.location.pathname.startsWith("/login")) window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  },
);
