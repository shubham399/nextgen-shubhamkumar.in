import { Resend } from "resend";

export function getResend() {
  const key = process.env.RESEND_KEY;
  if (!key) throw new Error("RESEND_KEY not configured");
  return new Resend(key);
}
