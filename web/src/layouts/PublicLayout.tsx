import { Link, Outlet, useLocation } from "react-router";
import { useCustomerAuth } from "../app/CustomerAuthProvider";

const CUSTOMER_AREAS = ["/b/", "/booking/", "/queue/", "/account"];

export function PublicLayout() {
  const { account, status } = useCustomerAuth();
  const { pathname, search } = useLocation();
  const inCustomerArea = CUSTOMER_AREAS.some((p) => pathname.startsWith(p));
  const onAuthPage = pathname.startsWith("/account/login") || pathname.startsWith("/account/register");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-4">
      <a href="#main" className="sr-only focus:not-sr-only focus:bg-paper focus:p-3">Skip to main content</a>
      {inCustomerArea && !onAuthPage && status !== "loading" ? (
        <header className="flex min-h-12 items-center justify-end gap-4 pt-3">
          {account ? (
            <Link to="/account" className="font-bold text-bottle underline">{account.name.split(" ")[0]}: my bookings</Link>
          ) : (
            <Link to={`/account/login?next=${encodeURIComponent(pathname + search)}`} className="font-bold text-bottle underline">Log in</Link>
          )}
        </header>
      ) : null}
      <main id="main" className="flex-1 py-6"><Outlet /></main>
      <footer className="py-6 text-moss">Bookings by Chairly</footer>
    </div>
  );
}
