"use client";

import { authenticate, type AuthState } from "@/actions/auth";
import { useActionState } from "react";

const initial: AuthState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(authenticate, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm text-muted">
          Work email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={pending}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm text-muted">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={pending}
        />
      </div>
      {state?.error ? (
        <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-accent">
          {state.success}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <button
          type="submit"
          name="mode"
          value="signin"
          disabled={pending}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Please wait…" : "Sign in"}
        </button>
        <button
          type="submit"
          name="mode"
          value="signup"
          disabled={pending}
          className="rounded-lg border border-border bg-surface-elevated px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface disabled:opacity-50"
        >
          {pending ? "Please wait…" : "Create account (Sign up)"}
        </button>
      </div>
    </form>
  );
}
