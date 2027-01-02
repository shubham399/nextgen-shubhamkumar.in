import type { Metadata } from "next";
import { getWorkouts, getWorkoutSummary } from "@/lib/api";
import WorkoutDashboard from "@/components/sections/WorkoutDashboard";

export const metadata: Metadata = {
  title: "Workout tracker - Shubham Kumar",
  description: "Training sessions, streaks, and health metrics.",
};

export default async function Health() {
  const [workouts, summary] = await Promise.all([
    getWorkouts(),
    getWorkoutSummary(),
  ]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <main id="main-content" tabIndex={-1} className="section-base">
        <WorkoutDashboard workouts={workouts} summary={summary} level="h1" />
      </main>
    </>
  );
}
