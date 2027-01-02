import DashboardSection, { Unavailable } from "../ui/DashboardSection";
import PRWeeklyChart from "../ui/PRWeeklyChart";
import StatGrid from "../ui/StatGrid";
import { COLOR_FULL, COLOR_PARTIAL } from "@/lib/chart";
import type { GitHubCommitsData } from "@/lib/github";

interface GitHubPRsProps {
  data: GitHubCommitsData | null;
}

export default function GitHubPRs({ data }: GitHubPRsProps) {
  if (!data || data.error) {
    return (
      <DashboardSection title="Commit activity">
        <Unavailable>Commit data is unavailable right now. Try again later.</Unavailable>
      </DashboardSection>
    );
  }

  const { delta } = data;
  const currentWeek = data.buckets.find((b) => !b.full);

  return (
    <DashboardSection title="Commit activity" description="GitHub commits over the last 13 weeks.">
      <div className="grid gap-5">
        <StatGrid
          className="grid-cols-2 lg:grid-cols-4"
          stats={[
            { label: "Total commits", value: (data.totalCommits ?? 0).toLocaleString(), sub: "last 13 weeks" },
            { label: "Active days", value: data.activeDays.toLocaleString(), sub: "last 13 weeks" },
            { label: "Recent commits", value: data.last30.toLocaleString(), sub: "last 30 days" },
            {
              label: "Weekly change",
              value: delta === null ? "n/a" : `${delta > 0 ? "+" : ""}${delta}%`,
              sub: `${data.last7.toLocaleString()} in last 7 days, ${data.prev7.toLocaleString()} in previous 7`,
              valueClass: !delta ? undefined : delta > 0 ? "text-success" : "text-error",
            },
          ]}
        />

        <div className="surface-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h3 className="font-headline text-sm font-semibold tracking-tight text-on-surface">Commits per week</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-label text-xs text-content-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: COLOR_FULL }} aria-hidden="true" />
                Full week
              </span>
              {currentWeek && (
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: COLOR_PARTIAL }} aria-hidden="true" />
                  Current week, {currentWeek.days} {currentWeek.days === 1 ? "day" : "days"} so far
                </span>
              )}
            </div>
          </div>
          <PRWeeklyChart buckets={data.buckets} />
        </div>
      </div>
    </DashboardSection>
  );
}
