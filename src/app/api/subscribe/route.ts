import { NextRequest, NextResponse } from "next/server";
import { colorGroups } from "@/lib/theme";
import { verifyTurnstile } from "@/lib/turnstile";
import { getResend } from "@/lib/newsletter";

const TRACKED = ["signup_page", "landing_page", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const MIN_FILL_MS = 1500;

// Turnstile is the only check: a passing signup goes straight to Resend, with no email confirmation.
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

    const segmentId = process.env.RESEND_SEGMENT_ID;
    const segments = segmentId ? { segments: [{ id: segmentId }] } : {};
    let { error: createErr } = await resend.contacts.create({ email, properties, ...segments });
    // A tracking property missing in Resend must not lose the signup: retry without properties.
    if (createErr?.statusCode === 422) {
      console.error("[subscribe] properties rejected, retrying without:", createErr);
      ({ error: createErr } = await resend.contacts.create({ email, ...segments }));
    }
    if (createErr) {
      console.error("[subscribe] create error:", createErr);
      return NextResponse.json({ error: "Subscription failed. Try again." }, { status: 500 });
    }

    const from = process.env.RESEND_FROM;
    if (!from) {
      console.error("[subscribe] RESEND_FROM not configured");
    }
    const { error: sendErr } = await resend.emails.send({
      from: from || "Shubham Kumar <hello@shubhkumar.in>",
      to: email,
      subject: "You're in.",
      html: getWelcomeHtml(),
    });
    if (sendErr) {
      console.error("[subscribe] welcome email error:", sendErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[subscribe] unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function getWelcomeHtml() {
  const c = colorGroups;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>You're in.</title>
</head>
<body style="margin:0;padding:0;background:${c.surface.surface};font-family:Inter,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.surface.surface};">
    <tr>
      <td align="center" style="padding:48px 20px;">

        <!-- Card -->
        <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:${c.surface['surface-container-low']};border-radius:16px;overflow:hidden;">

          <!-- Top accent bar -->
          <tr>
            <td style="height:3px;background:${c.primary.primary};"></td>
          </tr>

          <tr>
            <td style="padding:36px 36px 0;">

              <!-- Label -->
              <p style="margin:0 0 20px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${c.content['content-muted']};font-family:'Space Grotesk',sans-serif;">
                Signal acquired
              </p>

              <!-- Title -->
              <h1 style="margin:0 0 14px;font-size:22px;font-weight:700;line-height:1.3;letter-spacing:-0.03em;color:${c.content['on-surface']};font-family:'Space Grotesk',Arial,sans-serif;">
                You're wired in.
              </h1>

              <!-- Description -->
              <p style="margin:0 0 28px;font-size:14px;line-height:1.75;color:${c.content['on-surface-variant']};">
                I write when I have something worth saying -  new posts, projects, and thoughts on building things. You'll get it before anyone else. No spam. No noise.
              </p>

              <!-- Divider -->
              <div style="height:1px;background:${c.boundary.divider};margin:0 0 28px;"></div>

              <!-- CTA button -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                <tr>
                  <td style="border-radius:8px;background:${c.primary.primary};">
                    <a href="https://shubhkumar.in" style="display:inline-block;padding:11px 26px;font-family:'Space Grotesk',Arial,sans-serif;font-size:14px;font-weight:600;color:${c.primary['on-primary']};text-decoration:none;border-radius:8px;letter-spacing:0.01em;">
                      See what I'm building →
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 36px 28px;">
              <div style="height:1px;background:${c.boundary.divider};margin:0 0 20px;"></div>
              <p style="margin:0;font-size:11px;color:${c.content['content-subtle']};line-height:1.6;">
                Shubham · <a href="https://shubhkumar.in" style="color:${c.content['content-muted']};text-decoration:none;">shubhkumar.in</a>
                <br />
                You're receiving this because you subscribed to my newsletter.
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
