import Link from "next/link";
import { signOut } from "@/actions/auth";
import { NavLinks } from "@/components/layout/nav-links";

export function AppSidebar() {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-surface">
      <div className="border-b border-border px-4 py-5">
        <Link href="/dashboard" className="block">
          <span className="text-lg font-semibold tracking-tight text-foreground">
            MatchPrep
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            Opponent analysis
          </span>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        <NavLinks />
      </nav>
      <div className="border-t border-border p-3">
        <form action={signOut}>
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-muted transition hover:bg-surface-elevated hover:text-foreground"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
