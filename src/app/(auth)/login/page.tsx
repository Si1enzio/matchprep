import { LoginForm } from "@/components/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">MatchPrep</h1>
        <p className="mt-2 text-sm text-muted">
          Staff sign in or create your first account
        </p>
      </div>
      <div className="rounded-xl border border-border bg-surface p-6 shadow-lg">
        <LoginForm />
      </div>
    </div>
  );
}
