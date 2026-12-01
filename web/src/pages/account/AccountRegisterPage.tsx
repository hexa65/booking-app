import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useCustomerAuth } from "../../app/CustomerAuthProvider";
import { Button, TextField } from "../../components/ui/ui";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { PasswordRules } from "../../components/ui/PasswordRules";
import { errorMessage } from "../../lib/errors";
import { isStrongPassword } from "../../lib/passwordRules";
import { safeNext } from "../../lib/nextPath";
import { normalizePhone } from "../../lib/phone";

export default function AccountRegisterPage() {
  useDocumentTitle("Create an account");
  const { register } = useCustomerAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (name.trim().length < 2) found.name = "Enter your full name.";
    if (normalizePhone(phone) === null) found.phone = "Enter a phone number like 0801 234 5678.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = "Enter a valid email address.";
    if (!isStrongPassword(password)) found.password = "Your password does not meet all the rules below yet.";
    if (!consent) found.consent = "Please agree so shops can save your details.";
    setErrors(found); setFormError(null);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try { await register({ name: name.trim(), phone, email: email.trim(), password, consent: true }); navigate(next, { replace: true }); }
    catch (err: unknown) { setFormError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="mb-1">Create your account</h1>
      <p className="mb-4 text-moss">Already have one? <Link className="font-bold text-bottle underline" to={`/account/login?next=${encodeURIComponent(next)}`}>Log in</Link></p>
      <p className="mb-5 border-2 border-ink bg-paper p-3 font-semibold">Check your name and phone number carefully. They cannot be changed after you sign up.</p>
      <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
        <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />
        <TextField label="Phone number" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} hint="Example: 0801 234 5678. One account per phone number." autoComplete="tel" />
        <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" />
        <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} autoComplete="new-password" />
        <PasswordRules id="password-rules" password={password} />
        <div>
          <label className="flex min-h-12 items-start gap-3">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-6 w-6 shrink-0" aria-invalid={errors.consent ? true : undefined} />
            <span>I agree that the shops I book with may see my name and phone number to manage my bookings.</span>
          </label>
          {errors.consent ? <p className="font-semibold text-magenta">Problem: {errors.consent}</p> : null}
        </div>
        {formError ? <p role="alert" className="font-semibold text-magenta">Problem: {formError}</p> : null}
        <Button type="submit" block disabled={busy}>{busy ? "Creating your account" : "Create account"}</Button>
      </form>
    </div>
  );
}
