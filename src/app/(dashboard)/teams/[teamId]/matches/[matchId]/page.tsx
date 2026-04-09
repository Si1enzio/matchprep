import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTeam } from "@/actions/teams";
import { getMatch, updateMatch, deleteMatch } from "@/actions/matches";
import {
  createObservation,
  deleteObservation,
  getObservationsForMatch,
  updateObservation,
} from "@/actions/observations";
import {
  importanceLabels,
  observationCategoryLabels,
} from "@/lib/labels";
import type { ImportanceLevel, ObservationCategory } from "@/types/database";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const categories: ObservationCategory[] = [
  "identity",
  "strength",
  "weakness",
  "pressing",
  "attacking",
  "set_piece",
];

const importances: ImportanceLevel[] = ["low", "medium", "high", "critical"];

type Props = {
  params: Promise<{ teamId: string; matchId: string }>;
  searchParams: Promise<{
    category?: string;
    importance?: string;
    edit?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { teamId, matchId } = await params;
  const [team, match] = await Promise.all([
    getTeam(teamId),
    getMatch(teamId, matchId),
  ]);
  const label = match?.label ?? "Match";
  return { title: team ? `${label} · ${team.name}` : "Match" };
}

function filterHref(
  teamId: string,
  matchId: string,
  next: { category?: string; importance?: string }
) {
  const p = new URLSearchParams();
  if (next.category) p.set("category", next.category);
  if (next.importance) p.set("importance", next.importance);
  const q = p.toString();
  return `/teams/${teamId}/matches/${matchId}${q ? `?${q}` : ""}`;
}

export default async function MatchDetailPage({ params, searchParams }: Props) {
  const { teamId, matchId } = await params;
  const sp = await searchParams;

  const [team, match, observations] = await Promise.all([
    getTeam(teamId),
    getMatch(teamId, matchId),
    getObservationsForMatch(matchId),
  ]);

  if (!team || !match) notFound();

  let rows = observations;
  if (sp.category && categories.includes(sp.category as ObservationCategory)) {
    rows = rows.filter((o) => o.category === sp.category);
  }
  if (
    sp.importance &&
    importances.includes(sp.importance as ImportanceLevel)
  ) {
    rows = rows.filter((o) => o.importance === sp.importance);
  }

  if (sp.edit) {
    const extra = observations.find((o) => o.id === sp.edit);
    if (extra && !rows.some((r) => r.id === extra.id)) {
      rows = [...rows, extra];
    }
  }

  const editingObs = sp.edit
    ? observations.find((o) => o.id === sp.edit) ?? null
    : null;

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
        <span className="text-foreground">Match</span>
      </div>

      <PageHeader
        title={match.label ?? "Scouted match"}
        description={`${new Date(match.match_date).toLocaleString()} · ${match.competition ?? "Competition TBC"}`}
        actions={
          <>
            <Link
              href={`/teams/${teamId}/report`}
              className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:bg-surface-elevated"
            >
              Pre-match report
            </Link>
            <form action={deleteMatch.bind(null, teamId, matchId)}>
              <button
                type="submit"
                className="rounded-lg border border-danger/40 px-4 py-2 text-sm text-danger hover:bg-danger/10"
              >
                Delete match
              </button>
            </form>
          </>
        }
      />

      <Card className="mb-8">
        <CardTitle>Match details</CardTitle>
        <form
          action={updateMatch.bind(null, teamId, matchId)}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-muted">Date & time</label>
            <input
              type="datetime-local"
              name="match_date"
              required
              defaultValue={toLocalInput(match.match_date)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Label</label>
            <input name="label" defaultValue={match.label ?? ""} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Competition</label>
            <input name="competition" defaultValue={match.competition ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-muted">Venue</label>
            <input name="venue" defaultValue={match.venue ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-muted">Notes</label>
            <textarea name="notes" rows={2} defaultValue={match.notes ?? ""} />
          </div>
          <div>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950"
            >
              Save match
            </button>
          </div>
        </form>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase text-muted">Category</span>
        <FilterLink
          href={filterHref(teamId, matchId, {
            category: undefined,
            importance: sp.importance,
          })}
          active={!sp.category}
        >
          All
        </FilterLink>
        {categories.map((c) => (
          <FilterLink
            key={c}
            href={filterHref(teamId, matchId, {
              category: c,
              importance: sp.importance,
            })}
            active={sp.category === c}
          >
            {observationCategoryLabels[c]}
          </FilterLink>
        ))}
      </div>
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase text-muted">
          Importance
        </span>
        <FilterLink
          href={filterHref(teamId, matchId, {
            category: sp.category,
            importance: undefined,
          })}
          active={!sp.importance}
        >
          All
        </FilterLink>
        {importances.map((i) => (
          <FilterLink
            key={i}
            href={filterHref(teamId, matchId, {
              category: sp.category,
              importance: i,
            })}
            active={sp.importance === i}
          >
            {importanceLabels[i]}
          </FilterLink>
        ))}
        {(sp.category || sp.importance) && (
          <Link
            href={`/teams/${teamId}/matches/${matchId}`}
            className="ml-2 text-xs text-accent hover:underline"
          >
            Clear filters
          </Link>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <CardTitle>Observations ({rows.length})</CardTitle>
            <div className="mt-4 space-y-4">
              {rows.length === 0 ? (
                <p className="text-sm text-muted">
                  No observations match these filters.
                </p>
              ) : (
                rows.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-lg border border-border bg-surface-elevated/40 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="accent">
                          {observationCategoryLabels[o.category]}
                        </Badge>
                        <Badge variant="muted">
                          {importanceLabels[o.importance]}
                        </Badge>
                        {o.minute != null ? (
                          <span className="text-xs text-muted">{o.minute}′</span>
                        ) : null}
                      </div>
                      <div className="flex gap-3">
                        <Link
                          href={`/teams/${teamId}/matches/${matchId}?${new URLSearchParams({
                            ...(sp.category ? { category: sp.category } : {}),
                            ...(sp.importance ? { importance: sp.importance } : {}),
                            edit: o.id,
                          }).toString()}`}
                          className="text-xs font-medium text-accent hover:underline"
                        >
                          Edit
                        </Link>
                        <form action={deleteObservation.bind(null, teamId, matchId, o.id)}>
                          <button
                            type="submit"
                            className="text-xs text-danger hover:underline"
                          >
                            Delete
                          </button>
                        </form>
                      </div>
                    </div>
                    <h3 className="mt-2 font-semibold text-foreground">{o.title}</h3>
                    {o.description ? (
                      <p className="mt-1 text-sm text-muted">{o.description}</p>
                    ) : null}
                    {o.recommendation ? (
                      <p className="mt-3 border-l-2 border-accent/50 pl-3 text-sm text-foreground">
                        <span className="font-medium text-accent">Rec: </span>
                        {o.recommendation}
                      </p>
                    ) : null}
                    {editingObs?.id === o.id ? (
                      <div className="mt-4 border-t border-border pt-4">
                        <ObservationEditForm
                          teamId={teamId}
                          matchId={matchId}
                          observation={o}
                          query={sp}
                        />
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardTitle>Add observation</CardTitle>
            <form
              action={createObservation.bind(null, teamId, matchId)}
              className="mt-4 flex flex-col gap-3"
            >
              <input name="title" placeholder="Title" required />
              <div className="grid gap-3 sm:grid-cols-2">
                <select name="category" defaultValue="strength">
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {observationCategoryLabels[c]}
                    </option>
                  ))}
                </select>
                <select name="importance" defaultValue="medium">
                  {importances.map((i) => (
                    <option key={i} value={i}>
                      {importanceLabels[i]}
                    </option>
                  ))}
                </select>
              </div>
              <input name="minute" type="number" min={0} placeholder="Minute (optional)" />
              <textarea name="description" rows={3} placeholder="Description" />
              <textarea
                name="recommendation"
                rows={2}
                placeholder="Recommendation for our team"
              />
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950"
              >
                Save observation
              </button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
        active
          ? "bg-accent text-zinc-950"
          : "bg-surface-elevated text-muted ring-1 ring-border hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function ObservationEditForm({
  teamId,
  matchId,
  observation,
  query,
}: {
  teamId: string;
  matchId: string;
  observation: {
    id: string;
    title: string;
    description: string | null;
    recommendation: string | null;
    minute: number | null;
    category: ObservationCategory;
    importance: ImportanceLevel;
  };
  query: { category?: string; importance?: string };
}) {
  const qs = new URLSearchParams();
  if (query.category) qs.set("category", query.category);
  if (query.importance) qs.set("importance", query.importance);

  return (
    <form
      action={updateObservation.bind(null, teamId, matchId, observation.id)}
      className="flex flex-col gap-3"
    >
      <input name="title" defaultValue={observation.title} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="category" defaultValue={observation.category}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {observationCategoryLabels[c]}
            </option>
          ))}
        </select>
        <select name="importance" defaultValue={observation.importance}>
          {importances.map((i) => (
            <option key={i} value={i}>
              {importanceLabels[i]}
            </option>
          ))}
        </select>
      </div>
      <input
        name="minute"
        type="number"
        min={0}
        placeholder="Minute"
        defaultValue={observation.minute ?? ""}
      />
      <textarea
        name="description"
        rows={3}
        defaultValue={observation.description ?? ""}
      />
      <textarea
        name="recommendation"
        rows={2}
        defaultValue={observation.recommendation ?? ""}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          Update
        </button>
        <Link
          href={`/teams/${teamId}/matches/${matchId}${qs.toString() ? `?${qs}` : ""}`}
          className="rounded-lg border border-border px-4 py-2 text-sm text-muted"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
