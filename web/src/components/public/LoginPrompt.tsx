import { Link, useLocation } from "react-router";

/** Shown instead of the booking form when the customer is not logged in. */
export function LoginPrompt({ action }: { action: string }) {
  const { pathname, search } = useLocation();
  const next = encodeURIComponent(pathname + search);
  const link = "flex min-h-12 items-center justify-center px-5 font-display text-lg font-bold";
  return (
    <section aria-labelledby="login-prompt" className="flex flex-col gap-3 border-t-2 border-ink pt-5">
      <h2 id="login-prompt">Log in to {action}</h2>
      <p>You need an account so the shop knows who is coming. You give your name, phone number and email once. They cannot be changed later, which keeps bookings honest.</p>
      <Link to={`/account/register?next=${next}`} className={`${link} bg-bottle text-white`}>Create an account</Link>
      <Link to={`/account/login?next=${next}`} className={`${link} border-2 border-ink bg-paper text-ink`}>I already have an account</Link>
    </section>
  );
}
