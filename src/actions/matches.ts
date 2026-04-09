"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Match } from "@/types/database";

export async function createMatch(teamId: string, formData: FormData) {
  const matchDate = String(formData.get("match_date") ?? "").trim();
  if (!matchDate) throw new Error("Match date is required.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .insert({
      team_id: teamId,
      match_date: new Date(matchDate).toISOString(),
      competition: emptyToNull(formData.get("competition")),
      venue: emptyToNull(formData.get("venue")),
      label: emptyToNull(formData.get("label")),
      notes: emptyToNull(formData.get("notes")),
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
  redirect(`/teams/${teamId}/matches/${data.id as string}`);
}

export async function updateMatch(
  teamId: string,
  matchId: string,
  formData: FormData
) {
  const matchDate = String(formData.get("match_date") ?? "").trim();
  if (!matchDate) throw new Error("Match date is required.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("matches")
    .update({
      match_date: new Date(matchDate).toISOString(),
      competition: emptyToNull(formData.get("competition")),
      venue: emptyToNull(formData.get("venue")),
      label: emptyToNull(formData.get("label")),
      notes: emptyToNull(formData.get("notes")),
    })
    .eq("id", matchId)
    .eq("team_id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
  revalidatePath(`/teams/${teamId}/matches/${matchId}`);
}

export async function deleteMatch(teamId: string, matchId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("matches")
    .delete()
    .eq("id", matchId)
    .eq("team_id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
  redirect(`/teams/${teamId}`);
}

export async function getMatchesForTeam(teamId: string): Promise<Match[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("team_id", teamId)
    .order("match_date", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Match[];
}

export async function getMatch(
  teamId: string,
  matchId: string
): Promise<Match | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .eq("team_id", teamId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Match | null;
}

function emptyToNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}
