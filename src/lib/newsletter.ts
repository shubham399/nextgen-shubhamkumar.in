import { Resend } from "resend";

export const CONFIRM_TTL_SECONDS = 7 * 24 * 60 * 60;
export const confirmKey = (token: string) => `newsletter:confirm:${token}`;

export type PendingSignup = {
  email: string;
  properties: Record<string, string>;
};

export function getResend() {
  const key = process.env.RESEND_KEY;
  if (!key) throw new Error("RESEND_KEY not configured");
  return new Resend(key);
}
