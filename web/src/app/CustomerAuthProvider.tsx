import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { customerAuthService } from "../services/customerAuth";
import type { CustomerRegisterInput } from "../services/customerAuth";
import { customerTokenStore } from "../services/api";
import type { CustomerAccount } from "../types";

type Status = "loading" | "authed" | "anon";
interface CustomerAuthValue {
  account: CustomerAccount | null; status: Status;
  login: (email: string, password: string) => Promise<void>;
  register: (input: CustomerRegisterInput) => Promise<void>;
  logout: () => void;
}
const CustomerAuthContext = createContext<CustomerAuthValue | null>(null);

/** Same idea as the owner's AuthProvider, but for customers. The two logins never mix. */
export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [account, setAccount] = useState<CustomerAccount | null>(null);
  const [status, setStatus] = useState<Status>(customerTokenStore.get() ? "loading" : "anon");

  useEffect(() => {
    if (!customerTokenStore.get()) return;
    let cancelled = false;
    customerAuthService.me().then((a) => { if (!cancelled) { setAccount(a); setStatus("authed"); } })
      .catch(() => { if (!cancelled) { customerTokenStore.clear(); setStatus("anon"); } });
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await customerAuthService.login(email, password);
    customerTokenStore.set(res.token); setAccount(res.account); setStatus("authed");
  }, []);
  const register = useCallback(async (input: CustomerRegisterInput) => {
    const res = await customerAuthService.register(input);
    customerTokenStore.set(res.token); setAccount(res.account); setStatus("authed");
  }, []);
  const logout = useCallback(() => { customerTokenStore.clear(); setAccount(null); setStatus("anon"); qc.removeQueries({ queryKey: ["myBookings"] }); }, [qc]);

  const value = useMemo(() => ({ account, status, login, register, logout }), [account, status, login, register, logout]);
  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth(): CustomerAuthValue {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used inside CustomerAuthProvider");
  return ctx;
}
