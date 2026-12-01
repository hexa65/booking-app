import { passwordRules } from "../../lib/passwordRules";

/** Shows each password rule with a tick or a cross. The text also says met or not met, so it never relies on colour alone. */
export function PasswordRules({ password, id }: { password: string; id: string }) {
  const rules = passwordRules(password);
  return (
    <ul id={id} aria-label="Password rules" className="flex flex-col gap-1">
      {rules.map((r) => (
        <li key={r.id} className={`flex items-start gap-2 ${r.met ? "text-bottle" : "text-moss"}`}>
          <span aria-hidden="true" className="w-5 shrink-0 text-center font-bold">{r.met ? "\u2713" : "\u2717"}</span>
          <span>{r.label}<span className="sr-only">{r.met ? ": done" : ": not done yet"}</span></span>
        </li>
      ))}
    </ul>
  );
}
