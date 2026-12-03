import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "crypto";
import {
  getMe,
  getSocials,
  getContacts,
  getNav,
  getExperience,
  getSkills,
  getServices,
  getTestimonials,
  getCertificates,
  getWorkouts,
  getWorkoutSummary,
  fetchAPI,
} from "@/lib/api";
import { clearCache } from "@/lib/redis";

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function handler(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await fetchAPI("/api/cache/flush", { method: "POST" });
    await clearCache().catch((err) => console.error("[revalidate] redis clear failed", err));

    revalidatePath("/", "layout");
    for (const path of ["/llms.txt", "/llms-full.txt", "/rss", "/rss-full", "/dashboard"]) {
      revalidatePath(path);
    }

    const results = await Promise.allSettled([
      getMe(),
      getSocials(),
      getContacts(),
      getNav(),
      getExperience(),
      getSkills(),
      getServices(),
      getTestimonials(),
      getCertificates(),
      getWorkouts(),
      getWorkoutSummary(),
    ]);

    const errors = results.filter(
      (r): r is PromiseRejectedResult => r.status === "rejected"
    );

    if (errors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          revalidated: results.length - errors.length,
          total: results.length,
          errors: errors.map((e) => e.reason?.message),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      revalidated: results.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export { handler as GET, handler as POST };
