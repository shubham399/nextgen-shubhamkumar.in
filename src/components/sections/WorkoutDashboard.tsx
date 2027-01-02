import type { Workout, WorkoutSummary } from "@/types";
import { themeVar, themeVarAlpha } from "@/lib/theme";
import DashboardSection, { Unavailable } from "../ui/DashboardSection";
import StatGrid from "../ui/StatGrid";

interface WorkoutDashboardProps {
  workouts: Workout[];
  summary: WorkoutSummary | null;
  level?: "h1" | "h2";
}

function getMonthGrid(calendar: Record<string, string>, workouts: Workout[]) {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;

  const calKeys = Object.keys(calendar);
  if (!calKeys.length) return { year, month, cells: [] as { day: number; type: string | null; skipped: boolean }[] };

  const currentPrefix = `${year}-${String(month).padStart(2, "0")}`;
  const hasCurrentMonthData = calKeys.some(k => k.startsWith(currentPrefix));

  if (!hasCurrentMonthData && workouts.length > 0) {
    const lastDate = workouts.reduce((a, b) => a.createdAt > b.createdAt ? a : b).createdAt;
    const daysSince = Math.floor((now.getTime() - new Date(lastDate).getTime()) / 86400000);
    if (daysSince <= 7) {
      const d = new Date(lastDate);
      year = d.getFullYear();
      month = d.getMonth() + 1;
    }
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const cells: { day: number; type: string | null; skipped: boolean }[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push({ day: 0, type: null, skipped: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const calValue = calendar[dateStr];
    cells.push({
      day: d,
      type: calValue ?? null,
      skipped: !calValue && dateStr < todayStr,
    });
  }
  return { year, month, cells };
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_HEADERS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

// Live role references rather than hexes, so the calendar grid re-themes with
// the rest of the page. Keyed by role name, not by colour string, because each
// cell needs the same role twice: once solid for the label, once washed for the
// background. A role name is the only thing that can carry both.
const TYPE_ROLES: Record<string, string> = {
  gym: "data-1",
  cardio: "data-2",
  calisthenics: "data-4",
  rest: "data-3",
};

function getTypeRole(type: string): string {
  return TYPE_ROLES[type.toLowerCase()] ?? TYPE_ROLES.gym;
}

function getTypeColor(type: string): string {
  return themeVar(getTypeRole(type));
}

export default function WorkoutDashboard({ workouts, summary, level }: WorkoutDashboardProps) {
  if (!summary) {
    return (
      <DashboardSection level={level} title="Workout tracker">
        <Unavailable>Workout data is unavailable right now. Try again later.</Unavailable>
      </DashboardSection>
    );
  }
  const { year, month, cells } = getMonthGrid(summary.calendar, workouts);
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, index) => cells.slice(index * 7, index * 7 + 7));
  const monthWorkouts = workouts.filter(w => {
    if (!w.createdAt) return false;
    const d = new Date(w.createdAt);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  });
  const monthDuration = monthWorkouts.reduce((s, w) => s + (w.durationMinutes ?? 0), 0);
  const monthHrs = Math.floor(monthDuration / 60);

  const { daysAgo, type: lastType } = summary.lastWorkout;

  const allStats = [
    { label: "Workouts", value: monthWorkouts.length.toString(), sub: "this month" },
    { label: "Gym visit", value: `${summary.percentDays}%`, sub: "of days" },
    { label: "Streak", value: `${summary.streakWeeks} ${summary.streakWeeks === 1 ? "week" : "weeks"}`, sub: "in a row" },
    { label: "Trained", value: `${monthHrs}h ${monthDuration % 60}m`, sub: "this month" },
    { label: "Last workout", value: daysAgo === 0 ? "Today" : `${daysAgo} ${daysAgo === 1 ? "day" : "days"} ago`, sub: lastType },
    { label: "Preferred time", value: summary.preferredTimeOfDay || "n/a", sub: "for workouts", valueClass: "capitalize text-on-surface" },
    ...(summary.totalSets > 0 ? [{ label: "Sets", value: summary.totalSets.toLocaleString(), sub: "total" }] : []),
    ...(summary.totalVolumeKg > 0 ? [{ label: "Volume", value: `${summary.totalVolumeKg.toLocaleString()} kg`, sub: "total" }] : []),
  ];

  const today = new Date();
  const isCurrentMonth = month === today.getMonth() + 1 && year === today.getFullYear();

  return (
    <DashboardSection level={level} title="Workout tracker" description="Training sessions, streaks, and health metrics.">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="surface-card flex h-full flex-col p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-headline text-sm font-semibold tracking-tight text-on-surface">
              {MONTH_NAMES[month - 1]} {year}
            </h3>
            {!isCurrentMonth && (
              <span className="badge">Previous month</span>
            )}
          </div>

          {weeks.length ? (
            <table className="w-full table-fixed border-separate border-spacing-1 tabular-nums">
              <caption className="sr-only">{MONTH_NAMES[month - 1]} {year} workout calendar</caption>
              <thead>
                <tr>
                  {DAY_HEADERS.map((day) => (
                    <th key={day} scope="col" className="pb-2 text-center font-label text-xs font-medium capitalize text-content-subtle">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, weekIndex) => (
                  <tr key={weekIndex}>
                    {Array.from({ length: 7 }, (_, dayIndex) => {
                      const cell = week[dayIndex];
                      if (!cell?.day) return <td key={dayIndex} />;
                      const status = cell.type ?? (cell.skipped ? "No workout logged" : "No entry");
                      return (
                        <td key={dayIndex} className="py-0.5 text-center">
                          <span
                            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full font-label text-xs"
                            title={`${MONTH_NAMES[month - 1]} ${cell.day}: ${status}`}
                            style={{
                              backgroundColor: cell.skipped
                                ? themeVar("surface-container-high")
                                : cell.type
                                  ? themeVarAlpha(getTypeRole(cell.type), 0.2)
                                  : "transparent",
                              color: cell.skipped
                                ? themeVar("content-muted")
                                : cell.type
                                  ? getTypeColor(cell.type)
                                  : themeVar("content-subtle"),
                            }}
                          >
                            <span aria-hidden="true">{cell.day}</span>
                            <span className="sr-only">{MONTH_NAMES[month - 1]} {cell.day}: {status}</span>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="py-8 text-center font-body text-sm text-content-muted">No workout sessions to show yet.</p>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 font-label text-xs text-content-muted">
            {Object.entries(TYPE_ROLES).map(([type, role]) => (
              <span key={type} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: themeVar(role) }} aria-hidden="true" />
                <span className="capitalize">{type}</span>
              </span>
            ))}
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-surface-bright" aria-hidden="true" />
              No workout
            </span>
          </div>
        </div>

        <StatGrid stats={allStats} className="h-full grid-cols-2" />
      </div>
    </DashboardSection>
  );
}
