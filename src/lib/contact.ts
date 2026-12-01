export type ContactInput = { name: string; email: string; subject: string; message: string; website?: string };
export type ContactErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(input: Partial<ContactInput>): ContactErrors {
  const errors: ContactErrors = {};
  const name = (input.name ?? "").trim();
  const email = (input.email ?? "").trim();
  const subject = (input.subject ?? "").trim();
  const message = (input.message ?? "").trim();
  if (name.length < 2 || name.length > 100) errors.name = "Please enter your name (2–100 characters).";
  if (!EMAIL_RE.test(email) || email.length > 254) errors.email = "Please enter a valid email address.";
  if (subject.length < 3 || subject.length > 150) errors.subject = "Subject must be 3–150 characters.";
  if (message.length < 10 || message.length > 3000) errors.message = "Message must be 10–3000 characters.";
  return errors;
}
