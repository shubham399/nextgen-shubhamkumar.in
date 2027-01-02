import type { Experience } from "@/types";
import type { Stat } from "@/components/ui/StatGrid";

function getYearsOfExperience(experience: Experience[]): string {
  const starts = experience
    .filter((entry) => !entry.skip)
    .map((entry) => new Date(entry.start).getFullYear())
    .filter((year) => Number.isFinite(year));
  if (!starts.length) return "0+";
  // Start dates are years with no month, so count only years that are surely complete.
  return `${Math.max(new Date().getFullYear() - Math.min(...starts) - 1, 0)}+`;
}

export function getProof(experience: Experience[]): Stat[] {
  return [
    { label: "Years in production", value: getYearsOfExperience(experience), sub: "backend systems since 2018" },
    { label: "Latency removed", value: "90%", sub: "Juspay payout processing" },
    { label: "Launch success", value: "75%+", sub: "AirFi captive portals" },
  ];
}
