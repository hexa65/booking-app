import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useCustomerAuth } from "../../app/CustomerAuthProvider";
import { Button, TextField } from "../../components/ui/ui";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { errorMessage } from "../../lib/errors";
import { safeNext } from "../../lib/nextPath";

export default function AccountLoginPage() {
  useDocumentTitle("Log in");
  const { login } = useCustomerAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await login(email.trim(), password); navigate(next, { replace: true }); }
    catch (err: unknown) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return (
    <div>
      <h1 className="mb-1">Log in to book</h1>
      <p className="mb-5 text-moss">New here? <Link className="font-bold text-bottle underline" to={`/account/register?next=${encodeURIComponent(next)}`}>Create an account</Link></p>
      <form onSubmit={(e) => void onSubmit(e)} className="flex flex-col gap-4" noValidate>
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error ? <p role="alert" className="font-semibold text-magenta">Problem: {error}</p> : null}
        <Button type="submit" block disabled={busy}>{busy ? "Logging in" : "Log in"}</Button>
      </form>
    </div>
  );
}
