import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTeam } from "@/actions/teams";
import { getMatchesForTeam } from "@/actions/matches";
import { getObservationsForTeam } from "@/actions/observations";
import { getSetPieces } from "@/actions/set-pieces";
import {
  importanceLabels,
  reportSectionTitles,
  setPieceKindLabels,
} from "@/lib/labels";
import type { Observation, ObservationCategory } from "@/types/database";
import type { Metadata } from "next";

type Props = { params: Promise<{ teamId: string }> };

const reportCategories: {
  key: "identity" | "strengths" | "weaknesses" | "pressing" | "attacking" | "setPieces";
  category: ObservationCategory;
}[] = [
  { key: "identity", category: "identity" },
  { key: "strengths", category: "strength" },
  { key: "weaknesses", category: "weakness" },
  { key: "pressing", category: "pressing" },
  { key: "attacking", category: "attacking" },
  { key: "setPieces", category: "set_piece" },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { teamId } = await params;
  const team = await getTeam(teamId);
  return { title: team ? `Report · ${team.name}` : "Report" };
}

function sortObservations(list: Observation[]) {
  const rank = { critical: 0, high: 1, medium: 2, low: 3 } as const;
  return [...list].sort((a, b) => {
    const ir = rank[a.importance] - rank[b.importance];
    if (ir !== 0) return ir;
    const am = a.minute ?? 9999;
    const bm = b.minute ?? 9999;
    return am - bm;
  });
}

export default async function ReportPage({ params }: Props) {
  const { teamId } = await params;
  const team = await getTeam(teamId);
  if (!team) notFound();

  const [rawObs, pieces, matches] = await Promise.all([
    getObservationsForTeam(teamId),
    getSetPieces(teamId),
    getMatchesForTeam(teamId),
  ]);

  const matchLabel = new Map(matches.map((m) => [m.id, m.label ?? "Match"]));

  const byCategory = (cat: ObservationCategory) =>
    sortObservations(rawObs.filter((o) => o.category === cat));

  return (
    <>
      <div className="mb-6 text-sm text-muted">
        <Link href="/teams" className="hover:text-accent">
          Opponents
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/teams/${teamId}`} className="hover:text-accent">
          {team.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Pre-match report</span>
      </div>

      <PageHeader
        title="Pre-match report"
        description={`${team.name}${team.league ? ` · ${team.league}` : ""}`}
        actions={
          <Link
            href={`/teams/${teamId}`}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:bg-surface-elevated"
          >
            Back to opponent
          </Link>
        }
      />

      <div className="space-y-8">
        <Card>
          <CardTitle>{reportSectionTitles.identity}</CardTitle>
          {team.identity_notes ? (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {team.identity_notes}
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">No identity notes on file.</p>
          )}
          <ObservationBlock
            items={byCategory("identity")}
            matchLabel={matchLabel}
            emptyHint="Add identity observations from match scouting."
          />
        </Card>

        {reportCategories
          .filter((x) => x.key !== "identity" && x.key !== "setPieces")
          .map(({ key, category }) => (
            <Card key={key}>
              <CardTitle>{reportSectionTitles[key]}</CardTitle>
              <ObservationBlock
                items={byCategory(category)}
                matchLabel={matchLabel}
                emptyHint="No observations in this category yet."
              />
            </Card>
          ))}

        <Card>
          <CardTitle>{reportSectionTitles.setPieces}</CardTitle>
          <ObservationBlock
            items={byCategory("set_piece")}
            matchLabel={matchLabel}
            emptyHint="No set-piece narrative notes from observations."
          />
        </Card>

        <Card>
          <CardTitle>Structured set-piece warnings</CardTitle>
          <p className="mt-2 text-sm text-muted">
            Entries from the opponent&apos;s set-piece register (not match observations).
          </p>
          {pieces.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              No set-piece entries yet — add them on the opponent page.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {pieces.map((sp) => (
                <li
                  key={sp.id}
                  className="rounded-lg border border-border bg-surface-elevated/40 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">{setPieceKindLabels[sp.kind]}</Badge>
                    <Badge variant="muted">
                      Risk: {importanceLabels[sp.risk]}
                    </Badge>
                  </div>
                  {sp.label ? (
                    <p className="mt-2 font-medium text-foreground">{sp.label}</p>
                  ) : null}
                  <p className="mt-1 text-sm text-muted">{sp.notes}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function ObservationBlock({
  items,
  matchLabel,
  emptyHint,
}: {
  items: Observation[];
  matchLabel: Map<string, string>;
  emptyHint: string;
}) {
  if (items.length === 0) {
    return <p className="mt-4 text-sm text-muted">{emptyHint}</p>;
  }

  return (
    <ul className="mt-4 space-y-4">
      {items.map((o) => (
        <li
          key={o.id}
          className="rounded-lg border border-border bg-surface-elevated/30 p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted">{importanceLabels[o.importance]}</Badge>
            <span className="text-xs text-muted">
              {matchLabel.get(o.match_id) ?? "Match"}
            </span>
            {o.minute != null ? (
              <span className="text-xs text-muted">{o.minute}′</span>
            ) : null}
          </div>
          <p className="mt-2 font-semibold text-foreground">{o.title}</p>
          {o.description ? (
            <p className="mt-1 text-sm text-muted">{o.description}</p>
          ) : null}
          {o.recommendation ? (
            <p className="mt-3 border-l-2 border-accent/40 pl-3 text-sm text-foreground">
              <span className="font-medium text-accent">For us: </span>
              {o.recommendation}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
