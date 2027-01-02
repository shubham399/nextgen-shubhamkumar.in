import type { Social } from "@/types";
import DashboardSection, { Unavailable } from "../ui/DashboardSection";
import StatGrid, { type Stat } from "../ui/StatGrid";

interface SocialMetricsProps {
  socials: Social[];
  blogCount: number | null;
  twitterFollowers: number | null;
  github: { followers: number; publicRepos: number } | null;
  subscribers: number | null;
}

export default function SocialMetrics({ socials, blogCount, twitterFollowers, github, subscribers }: SocialMetricsProps) {
  const socialLinks = socials.filter((s) => s.name !== "Email" && s.name !== "GitHub" && s.name !== "Twitter" && s.name !== "LinkedIn" && s.name !== "Instagram");

  const stats: Stat[] = [
    ...(blogCount !== null ? [{ icon: "ion:document-text-outline", label: "Total blogs", value: blogCount.toLocaleString() }] : []),
    ...(twitterFollowers !== null ? [{ icon: "ion:logo-twitter", label: "Twitter followers", value: twitterFollowers.toLocaleString() }] : []),
    ...(subscribers !== null ? [{ icon: "ion:mail-outline", label: "Newsletter subscribers", value: subscribers.toLocaleString() }] : []),
    ...(github ? [
      { icon: "ion:logo-github", label: "GitHub public repositories", value: github.publicRepos.toLocaleString() },
      { icon: "ion:people-outline", label: "GitHub followers", value: github.followers.toLocaleString() },
    ] : []),
    ...socialLinks.map((s) => ({ icon: s.icon, label: s.name, value: s.username ?? s.name, sub: "Connect", href: s.href })),
  ];

  return (
    <DashboardSection
      title="Social media metrics"
      description="A snapshot of the channels where I share notes and experiments."
    >
      {stats.length ? (
        <StatGrid stats={stats} className="grid-cols-2 md:grid-cols-3 lg:grid-cols-5" />
      ) : (
        <Unavailable>Social metrics are unavailable right now. Try again later.</Unavailable>
      )}
    </DashboardSection>
  );
}
