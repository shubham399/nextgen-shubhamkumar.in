import mixpanel from "mixpanel-browser";

const token = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
const DIRECT = "https://api-eu.mixpanel.com";
let ready: Promise<void> | undefined;

// Ad blockers block mixpanel.com. Probe it once; if that fails, send through
// our own /relay path, which a rewrite in next.config.ts forwards to the same host.
async function pickHost() {
  try {
    // The root answers HEAD with 405; /track/ answers 200.
    await fetch(`${DIRECT}/track/`, {
      method: "HEAD",
      mode: "no-cors",
      signal: AbortSignal.timeout(3000),
    });
    return { api_host: DIRECT };
  } catch {
    return {
      api_host: `${window.location.origin}/relay`,
      // No trailing slash: Next.js would answer "track/" with a redirect first.
      api_routes: { track: "track", engage: "engage", groups: "groups" },
    };
  }
}

// Autocapture sends page views (on every route change, UTMs included), clicks,
// form submits and scroll depth. The named events below mark funnel steps.
export function initMixpanel() {
  if (ready || !token || typeof window === "undefined") return;
  ready = pickHost().then((host) => {
    mixpanel.init(token, {
      ...host,
      autocapture: {
        pageview: "url-with-path",
        capture_text_content: true,
        scroll_depth_percent_checkpoints: [25, 50, 75, 100],
      },
      // Session replay and click heatmaps. Form inputs are masked by default.
      record_sessions_percent: 100,
      record_heatmap_data: true,
      persistence: "localStorage",
      // Without this, browsers with Do Not Track on (Safari, Brave, many Firefox setups) send nothing.
      ignore_dnt: true,
      debug: process.env.NODE_ENV !== "production",
    });
    registerContext();
    listenGlobally();
  });
}

const LS_VISITS = "mp-visit-count";
const SS_VISIT = "mp-visit-counted";

// Sent with every event, so any report can be split by them.
function registerContext() {
  let visit = Number(localStorage.getItem(LS_VISITS) || 0);
  if (!sessionStorage.getItem(SS_VISIT)) {
    visit += 1;
    localStorage.setItem(LS_VISITS, String(visit));
    sessionStorage.setItem(SS_VISIT, "1");
  }
  const conn = (
    navigator as Navigator & { connection?: { effectiveType?: string } }
  ).connection;
  mixpanel.register({
    visit_number: visit,
    returning_visitor: visit > 1,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    device_type:
      window.innerWidth < 640
        ? "mobile"
        : window.innerWidth < 1024
          ? "tablet"
          : "desktop",
    color_scheme: window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
    reduced_motion: window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches,
    connection: conn?.effectiveType ?? null,
  });
  // Kept from the very first visit, even when later visits come from elsewhere.
  mixpanel.register_once({
    first_seen: new Date().toISOString(),
    first_landing_page: window.location.pathname,
    first_referrer: document.referrer || "$direct",
  });
}

const MAX_ERRORS = 5;

function listenGlobally() {
  // Links to other sites. sendBeacon so the event survives the page unloading.
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element | null)?.closest?.(
        "a[href]",
      ) as HTMLAnchorElement | null;
      if (
        !a ||
        a.host === window.location.host ||
        !a.protocol.startsWith("http")
      )
        return;
      mixpanel.track(
        "Outbound Link Clicked",
        {
          url: a.href,
          host: a.host,
          text: a.textContent?.trim().slice(0, 100) || null,
          page: window.location.pathname,
        },
        { transport: "sendBeacon" },
      );
    },
    true,
  );

  document.addEventListener("copy", () => {
    const selection = document.getSelection();
    const text = selection?.toString() ?? "";
    if (!text) return;
    const inCode = !!selection?.anchorNode?.parentElement?.closest("pre, code");
    mixpanel.track("Text Copied", {
      length: text.length,
      in_code: inCode,
      page: window.location.pathname,
    });
  });

  // First field touched in each form: shows who starts a form but does not send it.
  const started = new WeakSet<HTMLFormElement>();
  document.addEventListener("focusin", (e) => {
    const form = (e.target as Element | null)?.closest?.("form");
    if (!form || started.has(form)) return;
    started.add(form);
    const field = e.target as HTMLInputElement;
    mixpanel.track("Form Started", {
      form:
        form.getAttribute("aria-label") ||
        form.id ||
        form.getAttribute("action") ||
        null,
      field: field.name || field.type || null,
      page: window.location.pathname,
    });
  });

  let errors = 0;
  const reportError = (message: string, source: string | null) => {
    if (++errors > MAX_ERRORS) return;
    mixpanel.track("Client Error", {
      message: message.slice(0, 300),
      source,
      page: window.location.pathname,
    });
  };
  window.addEventListener("error", (e) =>
    reportError(e.message || "unknown", e.filename || null),
  );
  window.addEventListener("unhandledrejection", (e) =>
    reportError(
      e.reason instanceof Error ? e.reason.message : String(e.reason),
      "promise",
    ),
  );
}

// Time the page was actually visible, sent when the reader leaves it or hides the tab.
export function trackEngagement(
  page: string,
  visibleMs: number,
  maxScrollPct: number,
) {
  if (visibleMs < 1000) return;
  initMixpanel();
  void ready?.then(() =>
    mixpanel.track(
      "Page Engaged",
      {
        page,
        seconds_visible: Math.round(visibleMs / 1000),
        max_scroll_pct: maxScrollPct,
      },
      { transport: "sendBeacon" },
    ),
  );
}

// Links this browser's events to a newsletter subscriber, so their history shows on one profile.
export function identifySubscriber(email: string, source: string) {
  initMixpanel();
  void ready?.then(() => {
    mixpanel.identify(email.trim().toLowerCase());
    mixpanel.people.set({
      $email: email.trim().toLowerCase(),
      newsletter_source: source,
    });
    mixpanel.people.set_once({
      newsletter_signup_at: new Date().toISOString(),
    });
  });
}

// Events fired before the probe finishes wait for it instead of being dropped.
export function track(event: string, props?: Record<string, unknown>) {
  // Child effects (e.g. BlogViewCounter) run before <MixpanelInit /> in the layout.
  initMixpanel();
  void ready?.then(() => mixpanel.track(event, props));
}
