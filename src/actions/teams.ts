"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Team } from "@/types/database";

export async function createTeam(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teams")
    .insert({
      name,
      short_name: emptyToNull(formData.get("short_name")),
      league: emptyToNull(formData.get("league")),
      identity_notes: emptyToNull(formData.get("identity_notes")),
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/teams");
  redirect(`/teams/${data.id as string}`);
}

export async function updateTeam(teamId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("teams")
    .update({
      name,
      short_name: emptyToNull(formData.get("short_name")),
      league: emptyToNull(formData.get("league")),
      identity_notes: emptyToNull(formData.get("identity_notes")),
    })
    .eq("id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath("/teams");
  revalidatePath(`/teams/${teamId}`);
}

export async function deleteTeam(teamId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("teams").delete().eq("id", teamId);
  if (error) throw new Error(error.message);
  revalidatePath("/teams");
  redirect("/teams");
}

function emptyToNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

export async function getTeams(): Promise<Team[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Team[];
}

export async function getTeam(teamId: string): Promise<Team | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .eq("id", teamId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Team | null;
}
