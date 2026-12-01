export interface PasswordRule { id: "length" | "lower" | "upper" | "number" | "symbol"; label: string; met: boolean; }

export const MIN_PASSWORD_LENGTH = 8;

/** Every rule with whether the password meets it. A symbol is any character that is not a letter, number or space. */
export function passwordRules(password: string): PasswordRule[] {
  return [
    { id: "length", label: `At least ${MIN_PASSWORD_LENGTH} characters`, met: [...password].length >= MIN_PASSWORD_LENGTH },
    { id: "lower", label: "A lowercase letter", met: /\p{Ll}/u.test(password) },
    { id: "upper", label: "An uppercase letter", met: /\p{Lu}/u.test(password) },
    { id: "number", label: "A number", met: /\p{Nd}/u.test(password) },
    { id: "symbol", label: "A symbol (! @ # $ % - _ and so on)", met: /[^\p{L}\p{N}\s]/u.test(password) },
  ];
}

export function isStrongPassword(password: string): boolean {
  return passwordRules(password).every((r) => r.met);
}
