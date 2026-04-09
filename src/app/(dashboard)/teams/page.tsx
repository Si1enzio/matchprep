import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { getTeams } from "@/actions/teams";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Opponents",
};

export default async function TeamsPage() {
  const teams = await getTeams();

  return (
    <>
      <PageHeader
        title="Opponents"
        description="Manage opponent profiles, matches, and scouting notes."
        actions={
          <Link
            href="/teams/new"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:opacity-90"
          >
            Add opponent
          </Link>
        }
      />
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-elevated/80">
              <th className="px-4 py-3 font-medium text-muted">Name</th>
              <th className="hidden px-4 py-3 font-medium text-muted sm:table-cell">
                League
              </th>
              <th className="px-4 py-3 font-medium text-muted">Short</th>
              <th className="w-28 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {teams.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">
                  No opponents yet. Create one to start scouting.
                </td>
              </tr>
            ) : (
              teams.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-border/80 last:border-0 hover:bg-surface-elevated/50"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    <Link href={`/teams/${t.id}`} className="hover:text-accent">
                      {t.name}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">
                    {t.league ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted">{t.short_name ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/teams/${t.id}`}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
