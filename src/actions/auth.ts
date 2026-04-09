"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export type AuthState = {
  error?: string | null;
  success?: string | null;
};

export async function authenticate(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const mode = String(formData.get("mode") ?? "signin");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return {
      error:
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const usingPlaceholderValues =
    supabaseUrl.includes("your-project.supabase.co") ||
    supabaseAnon.includes("your-anon-key");
  if (usingPlaceholderValues) {
    return {
      error:
        "Supabase keys are still placeholders in .env.local. Replace them with real values from Supabase Project Settings -> API.",
    };
  }

  const supabase = await createClient();
  try {
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return { error: error.message };

      if (data.session) {
        revalidatePath("/", "layout");
        redirect("/dashboard");
      }

      return {
        success:
          "Account created. Check your email to confirm the account, then sign in.",
      };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };

    revalidatePath("/", "layout");
    redirect("/dashboard");
  } catch {
    return {
      error:
        "Connection to Supabase failed. Verify .env.local values and that your Supabase project is active.",
    };
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
