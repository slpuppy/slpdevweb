export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export type ValidationResult =
  | { ok: true; value: ContactMessage }
  | { ok: false; error: string }
  /** The hidden honeypot field was filled in: almost certainly a bot. */
  | { ok: false; spam: true };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 120, email: 200, message: 5000 } as const;

function field(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** Validates the contact form fields sent by ContactForm.astro. */
export function validateContactForm(form: FormData): ValidationResult {
  // Real visitors never see this field, so it should always arrive empty.
  if (field(form, "company")) return { ok: false, spam: true };

  const name = field(form, "name");
  const email = field(form, "email");
  const message = field(form, "message");

  if (!name || !email || !message) {
    return { ok: false, error: "Please fill in your name, email and message." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "That email address doesn't look right." };
  }
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
    return { ok: false, error: "Your message is too long." };
  }
  return { ok: true, value: { name, email, message } };
}
