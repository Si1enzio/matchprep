import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTeam, updateTeam, deleteTeam } from "@/actions/teams";
import { createMatch, getMatchesForTeam } from "@/actions/matches";
import {
  createKeyPlayer,
  deleteKeyPlayer,
  getKeyPlayers,
} from "@/actions/key-players";
import {
  createSetPiece,
  deleteSetPiece,
  getSetPieces,
} from "@/actions/set-pieces";
import { importanceLabels, setPieceKindLabels, threatLabels } from "@/lib/labels";
import type { Metadata } from "next";

type Props = { params: Promise<{ teamId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { teamId } = await params;
  const team = await getTeam(teamId);
  return { title: team?.name ?? "Opponent" };
}

export default async function TeamDetailPage({ params }: Props) {
  const { teamId } = await params;
  const team = await getTeam(teamId);
  if (!team) notFound();

  const [matches, players, pieces] = await Promise.all([
    getMatchesForTeam(teamId),
    getKeyPlayers(teamId),
    getSetPieces(teamId),
  ]);

  return (
    <>
      <PageHeader
        title={team.name}
        description={team.league ?? "Opponent workspace"}
        actions={
          <>
            <Link
              href={`/teams/${teamId}/report`}
              className="rounded-lg border border-accent/50 bg-accent-muted/20 px-4 py-2 text-sm font-medium text-accent"
            >
              Pre-match report
            </Link>
            <form action={deleteTeam.bind(null, teamId)}>
              <button
                type="submit"
                className="rounded-lg border border-danger/40 px-4 py-2 text-sm text-danger hover:bg-danger/10"
              >
                Delete opponent
              </button>
            </form>
          </>
        }
      />

      <div className="mb-10 max-w-2xl rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
          Profile
        </h2>
        <form action={updateTeam.bind(null, teamId)} className="flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm text-muted">
              Name
            </label>
            <input id="name" name="name" required defaultValue={team.name} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="short_name" className="mb-1.5 block text-sm text-muted">
                Short name
              </label>
              <input
                id="short_name"
                name="short_name"
                defaultValue={team.short_name ?? ""}
              />
            </div>
            <div>
              <label htmlFor="league" className="mb-1.5 block text-sm text-muted">
                League
              </label>
              <input id="league" name="league" defaultValue={team.league ?? ""} />
            </div>
          </div>
          <div>
            <label htmlFor="identity_notes" className="mb-1.5 block text-sm text-muted">
              Identity notes
            </label>
            <textarea
              id="identity_notes"
              name="identity_notes"
              rows={4}
              defaultValue={team.identity_notes ?? ""}
            />
          </div>
          <button
            type="submit"
            className="w-fit rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950"
          >
            Save profile
          </button>
        </form>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardTitle>Key players</CardTitle>
          <ul className="mt-4 space-y-3">
            {players.length === 0 ? (
              <li className="text-sm text-muted">No key players yet.</li>
            ) : (
              players.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-surface-elevated/50 p-3 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted">
                      {p.position ?? "Position TBC"} · Threat:{" "}
                      {threatLabels[p.threat]}
                    </p>
                    {p.notes ? (
                      <p className="mt-1 text-sm text-muted">{p.notes}</p>
                    ) : null}
                  </div>
                  <form action={deleteKeyPlayer.bind(null, teamId, p.id)}>
                    <button
                      type="submit"
                      className="text-xs text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </form>
                </li>
              ))
            )}
          </ul>
          <form
            action={createKeyPlayer.bind(null, teamId)}
            className="mt-6 flex flex-col gap-3 border-t border-border pt-6"
          >
            <p className="text-xs font-medium uppercase text-muted">Add player</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="name" placeholder="Name" required />
              <input name="position" placeholder="Position" />
            </div>
            <textarea name="notes" rows={2} placeholder="Notes" />
            <div className="flex flex-wrap items-center gap-3">
              <select name="threat" defaultValue="medium" className="w-auto">
                <option value="low">Threat: Low</option>
                <option value="medium">Threat: Medium</option>
                <option value="high">Threat: High</option>
              </select>
              <button
                type="submit"
                className="rounded-lg bg-surface-elevated px-3 py-2 text-sm font-medium text-foreground ring-1 ring-border"
              >
                Add
              </button>
            </div>
          </form>
        </Card>

        <Card>
          <CardTitle>Set pieces</CardTitle>
          <ul className="mt-4 space-y-3">
            {pieces.length === 0 ? (
              <li className="text-sm text-muted">No set-piece entries yet.</li>
            ) : (
              pieces.map((sp) => (
                <li
                  key={sp.id}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-surface-elevated/50 p-3 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="accent">
                        {setPieceKindLabels[sp.kind]}
                      </Badge>
                      <span className="text-xs text-muted">
                        Risk: {importanceLabels[sp.risk]}
                      </span>
                    </div>
                    {sp.label ? (
                      <p className="mt-1 font-medium text-foreground">{sp.label}</p>
                    ) : null}
                    <p className="mt-1 text-sm text-muted">{sp.notes}</p>
                  </div>
                  <form action={deleteSetPiece.bind(null, teamId, sp.id)}>
                    <button
                      type="submit"
                      className="text-xs text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </form>
                </li>
              ))
            )}
          </ul>
          <form
            action={createSetPiece.bind(null, teamId)}
            className="mt-6 flex flex-col gap-3 border-t border-border pt-6"
          >
            <p className="text-xs font-medium uppercase text-muted">Add set piece</p>
            <select name="kind" defaultValue="corner_attack" className="w-full sm:max-w-xs">
              {Object.entries(setPieceKindLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input name="label" placeholder="Label (optional)" />
            <textarea name="notes" rows={2} placeholder="Notes" />
            <div className="flex flex-wrap items-center gap-3">
              <select name="risk" defaultValue="medium" className="w-auto">
                {Object.entries(importanceLabels).map(([k, v]) => (
                  <option key={k} value={k}>
                    Risk: {v}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-surface-elevated px-3 py-2 text-sm font-medium text-foreground ring-1 ring-border"
              >
                Add
              </button>
            </div>
          </form>
        </Card>
      </div>

      <Card className="mt-8">
        <CardTitle>Matches</CardTitle>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-surface-elevated/80">
                <th className="px-3 py-2 font-medium text-muted">When</th>
                <th className="px-3 py-2 font-medium text-muted">Label</th>
                <th className="px-3 py-2 font-medium text-muted">Competition</th>
                <th className="w-24 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {matches.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-muted">
                    No matches yet.
                  </td>
                </tr>
              ) : (
                matches.map((m) => (
                  <tr key={m.id} className="border-t border-border/80">
                    <td className="px-3 py-2 text-foreground">
                      {new Date(m.match_date).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-3 py-2 text-muted">{m.label ?? "—"}</td>
                    <td className="px-3 py-2 text-muted">
                      {m.competition ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Link
                        href={`/teams/${teamId}/matches/${m.id}`}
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
        <div className="mt-6">
          <h3 className="mb-3 text-xs font-semibold uppercase text-muted">
            New match
          </h3>
          <form
            action={createMatch.bind(null, teamId)}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-muted">Date & time</label>
              <input type="datetime-local" name="match_date" required />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Label</label>
              <input name="label" placeholder="e.g. H1 vs us" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted">Competition</label>
              <input name="competition" placeholder="League" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-muted">Venue</label>
              <input name="venue" placeholder="Stadium" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-muted">Notes</label>
              <input name="notes" placeholder="Optional" />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-zinc-950"
              >
                Add match
              </button>
            </div>
          </form>
        </div>
      </Card>
    </>
  );
}
