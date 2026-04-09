import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getDashboardCounts } from "@/actions/stats";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function DashboardPage() {
  const counts = await getDashboardCounts();

  const tiles = [
    { label: "Opponents", value: counts.teams, href: "/teams" },
    { label: "Matches logged", value: counts.matches, href: "/teams" },
    { label: "Observations", value: counts.observations, href: "/teams" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        description="Quick snapshot of your scouting database."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href}>
            <Card className="transition hover:border-accent/40">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                {t.label}
              </p>
              <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
                {t.value}
              </p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="mt-8">
        <Card>
          <p className="text-sm text-muted">
            Add an opponent from{" "}
            <Link href="/teams" className="font-medium text-accent underline-offset-2 hover:underline">
              Opponents
            </Link>
            , attach matches, then log observations with categories that feed the pre-match report.
          </p>
        </Card>
      </div>
    </>
  );
}
