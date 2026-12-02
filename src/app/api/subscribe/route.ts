import { NextRequest, NextResponse } from "next/server";
import { colorGroups } from "@/lib/theme";
import { verifyTurnstile } from "@/lib/turnstile";
import { CONFIRM_TTL_SECONDS, confirmKey, getResend, type PendingSignup } from "@/lib/newsletter";
import { redis } from "@/lib/redis";

const TRACKED = ["signup_page", "landing_page", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const MIN_FILL_MS = 1500;

// Step 1 of 2: save the signup in Redis for 7 days and email a confirm link.
// The contact is only added to Resend in /api/subscribe/confirm, after the person clicks it.
export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { email, company, elapsed } = body;

    // Bot: honeypot filled, or form sent faster than a person can type. Fake success so it does not retry.
    if (company || typeof elapsed !== "number" || elapsed < MIN_FILL_MS) {
      console.warn("[subscribe] bot rejected", { company: Boolean(company), elapsed });
      return NextResponse.json({ success: true });
    }

    if (!(await verifyTurnstile(body.turnstileToken, "newsletter", req))) {
      return NextResponse.json({ error: "Verification failed. Refresh and try again." }, { status: 403 });
    }

    const properties: Record<string, string> = Object.fromEntries(
      TRACKED.flatMap((k) => (typeof body[k] === "string" && body[k] ? [[k, body[k].slice(0, 200)]] : []))
    );

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    const resend = getResend();

    const { data: existing, error: getErr } = await resend.contacts.get({ email });
    if (getErr && getErr?.statusCode !== 404) {
      console.error("[subscribe] check error:", getErr);
      return NextResponse.json(
        { error: "Failed to verify subscription status" },
        { status: 500 }
      );
    }

    // Same reply as a new signup, so the form cannot be used to check who is on the list.
    if (existing) {
      return NextResponse.json({ success: true });
    }

    const token = crypto.randomUUID();
    const pending: PendingSignup = { email, properties };
    await (await redis()).set(confirmKey(token), JSON.stringify(pending), { EX: CONFIRM_TTL_SECONDS });

    const from = process.env.RESEND_FROM;
    if (!from) {
      console.error("[subscribe] RESEND_FROM not configured");
    }

    const confirmUrl = `${req.nextUrl.origin}/newsletter/confirm?token=${token}`;
    const { error: sendErr } = await resend.emails.send({
      from: from || "Shubham Kumar <hello@shubhkumar.in>",
      to: email,
      subject: "Confirm your subscription",
      html: getConfirmHtml(confirmUrl),
    });
    if (sendErr) {
      console.error("[subscribe] confirm email error:", sendErr);
      return NextResponse.json({ error: "Could not send the confirmation email. Try again." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[subscribe] unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function getConfirmHtml(confirmUrl: string) {
  const c = colorGroups;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Confirm your subscription</title>
</head>
<body style="margin:0;padding:0;background:${c.surface.surface};font-family:Inter,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.surface.surface};">
    <tr>
      <td align="center" style="padding:48px 20px;">
        <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:${c.surface['surface-container-low']};border-radius:16px;overflow:hidden;">
          <tr>
            <td style="height:3px;background:${c.primary.primary};"></td>
          </tr>
          <tr>
            <td style="padding:36px 36px 0;">
              <p style="margin:0 0 20px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${c.content['content-muted']};font-family:'Space Grotesk',sans-serif;">
                One more step
              </p>
              <h1 style="margin:0 0 14px;font-size:22px;font-weight:700;line-height:1.3;letter-spacing:-0.03em;color:${c.content['on-surface']};font-family:'Space Grotesk',Arial,sans-serif;">
                Confirm your subscription
              </h1>
              <p style="margin:0 0 28px;font-size:14px;line-height:1.75;color:${c.content['on-surface-variant']};">
                Someone, hopefully you, signed this address up for my newsletter. Click below to confirm. The link works for 7 days.
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                <tr>
                  <td style="border-radius:8px;background:${c.primary.primary};">
                    <a href="${confirmUrl}" style="display:inline-block;padding:11px 26px;font-family:'Space Grotesk',Arial,sans-serif;font-size:14px;font-weight:600;color:${c.primary['on-primary']};text-decoration:none;border-radius:8px;letter-spacing:0.01em;">
                      Confirm subscription →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 36px 28px;">
              <div style="height:1px;background:${c.boundary.divider};margin:0 0 20px;"></div>
              <p style="margin:0;font-size:11px;color:${c.content['content-subtle']};line-height:1.6;">
                Didn't sign up? Ignore this email. You won't be added.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
