import { useId, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useAuth } from "../app/AuthProvider";
import { Button, TextField } from "../components/ui/ui";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { parseShopSlug } from "../lib/shopLink";

type Side = "customer" | "owner";
const SIDES: { id: Side; label: string }[] = [
  { id: "customer", label: "I'm a customer" },
  { id: "owner", label: "I'm a shop owner" },
];
const BUTTON = "flex min-h-12 items-center justify-center px-5 font-display text-lg font-bold";

export function HomePage() {
  useDocumentTitle("Bookings for barbershops and salons");
  const { status } = useAuth();
  const [side, setSide] = useState<Side>("customer");
  const baseId = useId();
  if (status === "authed") return <Navigate to="/app" replace />;

  // Arrow keys move between the two options, like any tab control.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>): void {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next: Side = side === "customer" ? "owner" : "customer";
    setSide(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Who are you?" onKeyDown={onKeyDown} className="grid grid-cols-2 border-2 border-ink bg-paper">
        {SIDES.map((s) => {
          const selected = s.id === side;
          return (
            <button key={s.id} id={`${baseId}-tab-${s.id}`} type="button" role="tab" aria-selected={selected} aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1} onClick={() => setSide(s.id)}
              className={`min-h-12 px-2 font-display text-lg font-bold ${selected ? "bg-ink text-paper" : "bg-paper text-ink"}`}>
              {s.label}
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${side}`} className="flex flex-col gap-5">
        {side === "customer" ? <CustomerPanel /> : <OwnerPanel />}
      </div>
    </div>
  );
}

function CustomerPanel() {
  const navigate = useNavigate();
  const [shop, setShop] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const slug = parseShopSlug(shop);
    if (slug === null) { setError("Enter the shop's link or its short name, like crown-cuts."); return; }
    setError(null);
    navigate(`/b/${slug}`);
  }

  return (
    <>
      <h1>Book your next haircut in under a minute</h1>
      <p className="text-lg">Pick a time that is really free, from your phone. Log in once and your bookings are all in one place.</p>
      <Link to="/account/login" className={`${BUTTON} bg-bottle text-white`}>Log in</Link>
      <Link to="/account/register" className={`${BUTTON} border-2 border-ink bg-paper text-ink`}>Create account</Link>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3 border-t-2 border-ink pt-5">
        <h2>Have a shop's link?</h2>
        <TextField label="Shop link or short name" value={shop} onChange={(e) => setShop(e.target.value)} error={error ?? undefined}
          hint="Paste the link the shop sent you, or type its short name." autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <Button type="submit" variant="secondary">Go to shop</Button>
      </form>
    </>
  );
}

function OwnerPanel() {
  return (
    <>
      <h1>Customers book on their phone. You stop chasing no-shows.</h1>
      <p className="text-lg">
        Chairly gives your barbershop or salon a booking page that only shows times that are really free,
        and a live queue for walk-ins. No more answering the same WhatsApp messages.
      </p>
      <Link to="/register" className={`${BUTTON} bg-bottle text-white`}>Create my shop</Link>
      <Link to="/login" className={`${BUTTON} border-2 border-ink bg-paper text-ink`}>Owner log in</Link>
    </>
  );
}
