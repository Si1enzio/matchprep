import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { createTeam } from "@/actions/teams";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New opponent",
};

export default function NewTeamPage() {
  return (
    <>
      <PageHeader
        title="New opponent"
        description="Create a profile for an upcoming opponent."
        actions={
          <Link
            href="/teams"
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted transition hover:bg-surface-elevated"
          >
            Cancel
          </Link>
        }
      />
      <div className="max-w-xl rounded-xl border border-border bg-surface p-6">
        <form action={createTeam} className="flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm text-muted">
              Name <span className="text-danger">*</span>
            </label>
            <input id="name" name="name" required placeholder="e.g. City FC" />
          </div>
          <div>
            <label htmlFor="short_name" className="mb-1.5 block text-sm text-muted">
              Short name
            </label>
            <input id="short_name" name="short_name" placeholder="CFC" />
          </div>
          <div>
            <label htmlFor="league" className="mb-1.5 block text-sm text-muted">
              League / competition
            </label>
            <input id="league" name="league" placeholder="Premier Division" />
          </div>
          <div>
            <label htmlFor="identity_notes" className="mb-1.5 block text-sm text-muted">
              Identity notes
            </label>
            <textarea
              id="identity_notes"
              name="identity_notes"
              rows={4}
              placeholder="Style of play, typical shape, headline traits…"
            />
          </div>
          <button
            type="submit"
            className="mt-2 w-fit rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-zinc-950"
          >
            Create opponent
          </button>
        </form>
      </div>
    </>
  );
}
