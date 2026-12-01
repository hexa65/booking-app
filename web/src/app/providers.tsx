import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { ReactNode } from "react";
import { ToastProvider } from "../components/ui/toast";
import { AuthProvider } from "./AuthProvider";
import { CustomerAuthProvider } from "./CustomerAuthProvider";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 5_000 } } });

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider><AuthProvider><CustomerAuthProvider>{children}</CustomerAuthProvider></AuthProvider></ToastProvider>
      {import.meta.env.DEV ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  );
}
