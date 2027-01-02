"use client";

import { BarChart, Bar, Cell, LabelList, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

import { COLOR_FULL, COLOR_PARTIAL, barLabel, barMargin, barTooltip, barXAxis } from "@/lib/chart";

interface PRBucket {
  label: string;
  count: number;
  full: boolean;
  days: number;
}

interface PRWeeklyChartProps {
  buckets: PRBucket[];
}

export default function PRWeeklyChart({ buckets }: PRWeeklyChartProps) {
  return (
    <>
      <table className="sr-only">
        <caption>Commits per week</caption>
        <thead><tr><th scope="col">Week</th><th scope="col">Commits</th><th scope="col">Period</th></tr></thead>
        <tbody>
          {buckets.map((bucket) => (
            <tr key={bucket.label}>
              <th scope="row">{bucket.label}</th>
              <td>{bucket.count}</td>
              <td>{bucket.full ? "Full week" : `Partial week, ${bucket.days} days`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={buckets} accessibilityLayer={false} margin={barMargin}>
            <XAxis dataKey="label" {...barXAxis} interval="equidistantPreserveStart" />
            <YAxis hide domain={[0, "dataMax"]} />
            <Tooltip
              {...barTooltip}
              labelFormatter={(label) => `Week of ${label}`}
              formatter={(value, _name, item) => [
                `${Number(value).toLocaleString()}${item.payload.full ? "" : ` (${item.payload.days}d so far)`}`,
                "Commits",
              ]}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false}>
              {buckets.map((bucket) => (
                <Cell key={bucket.label} fill={bucket.full ? COLOR_FULL : COLOR_PARTIAL} />
              ))}
              <LabelList dataKey="count" {...barLabel} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
