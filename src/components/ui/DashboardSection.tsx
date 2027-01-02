import AnimateOnScroll from "./AnimateOnScroll";

interface DashboardSectionProps {
  title: string;
  description?: string;
  level?: "h1" | "h2";
  children: React.ReactNode;
}

export default function DashboardSection({ title, description, level: Heading = "h2", children }: DashboardSectionProps) {
  return (
    <section>
      <AnimateOnScroll>
        <div className="mb-5">
          <Heading
            className={`font-headline tracking-tight text-on-surface ${Heading === "h1" ? "text-3xl font-bold sm:text-4xl" : "text-xl font-semibold"}`}
          >
            {title}
          </Heading>
          {description && <p className="mt-1 font-body text-sm text-content-muted">{description}</p>}
        </div>
        {children}
      </AnimateOnScroll>
    </section>
  );
}

export function Unavailable({ children }: { children: React.ReactNode }) {
  return <p className="surface-card p-5 font-body text-sm text-on-surface-variant">{children}</p>;
}
