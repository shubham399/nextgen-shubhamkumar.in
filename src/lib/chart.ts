import { themeVar, themeVarAlpha } from "@/lib/theme";

export const COLOR_FULL = themeVar("primary");
export const COLOR_PARTIAL = themeVarAlpha("primary", 0.55);

// Shared recharts props for the dashboard bar charts. Every bar carries its value, so there is no Y axis.
export const barXAxis = {
  tick: { fontSize: 11, fill: themeVar("content-muted") },
  axisLine: { stroke: themeVar("divider") },
  tickLine: false,
  minTickGap: 4,
};

export const barMargin = { top: 20, right: 8, left: 8, bottom: 0 };

export const barLabel = {
  position: "top" as const,
  fontSize: 11,
  fill: themeVar("on-surface-variant"),
  formatter: (value: unknown) => Number(value).toLocaleString(),
};

export const barTooltip = {
  cursor: { fill: themeVarAlpha("on-surface", 0.05) },
  contentStyle: {
    background: themeVar("surface-overlay"),
    border: "none",
    borderRadius: 8,
    fontSize: 12,
  },
  labelStyle: { color: themeVar("content-muted") },
  itemStyle: { color: themeVar("on-surface") },
};
