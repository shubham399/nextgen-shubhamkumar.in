import type { Experience } from "@/types";
import { getProof } from "@/lib/proof";
import SectionHeader from "../ui/SectionHeader";
import AnimateOnScroll from "../ui/AnimateOnScroll";
import StatGrid from "../ui/StatGrid";

export default function About({ experience }: { experience: Experience[] }) {
  return (
    <section id="about" className="section-base">
      <SectionHeader
        label="Point of view"
        title="What I optimize for"
        description="The through-line is simple: make complex systems easier to operate."
      />

      <AnimateOnScroll className="grid gap-5">
        <StatGrid stats={getProof(experience)} className="sm:grid-cols-3" />
        <div className="surface-card grid gap-x-6 gap-y-3 p-5 sm:p-6 lg:grid-cols-3">
          <h3 className="font-headline text-lg font-bold tracking-tight text-on-surface">
            Make the system legible.
          </h3>
          <p className="font-body text-sm leading-relaxed text-on-surface-variant lg:col-span-2">
            My work spans the systems behind fast payments and in-flight connectivity, where latency, availability, and failure behavior matter more than novelty.
          </p>
        </div>
      </AnimateOnScroll>
    </section>
  );
}
