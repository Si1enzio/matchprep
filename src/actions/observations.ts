"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Observation, ObservationCategory, ImportanceLevel } from "@/types/database";

const categories: ObservationCategory[] = [
  "identity",
  "strength",
  "weakness",
  "pressing",
  "attacking",
  "set_piece",
];

const importances: ImportanceLevel[] = ["low", "medium", "high", "critical"];

function parseCategory(v: FormDataEntryValue | null): ObservationCategory | null {
  const s = String(v ?? "");
  return categories.includes(s as ObservationCategory)
    ? (s as ObservationCategory)
    : null;
}

function parseImportance(v: FormDataEntryValue | null): ImportanceLevel {
  const s = String(v ?? "medium");
  return importances.includes(s as ImportanceLevel)
    ? (s as ImportanceLevel)
    : "medium";
}

export async function createObservation(
  teamId: string,
  matchId: string,
  formData: FormData
) {
  const title = String(formData.get("title") ?? "").trim();
  const category = parseCategory(formData.get("category"));
  if (!title) throw new Error("Title is required.");
  if (!category) throw new Error("Category is required.");

  const minuteRaw = String(formData.get("minute") ?? "").trim();
  const minute =
    minuteRaw === "" ? null : Number.parseInt(minuteRaw, 10);
  if (minute !== null && Number.isNaN(minute)) {
    throw new Error("Minute must be a number.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("observations").insert({
    match_id: matchId,
    minute,
    category,
    title,
    description: emptyToNull(formData.get("description")),
    importance: parseImportance(formData.get("importance")),
    recommendation: emptyToNull(formData.get("recommendation")),
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}/matches/${matchId}`);
  revalidatePath(`/teams/${teamId}/report`);
}

export async function updateObservation(
  teamId: string,
  matchId: string,
  observationId: string,
  formData: FormData
) {
  const title = String(formData.get("title") ?? "").trim();
  const category = parseCategory(formData.get("category"));
  if (!title) throw new Error("Title is required.");
  if (!category) throw new Error("Category is required.");

  const minuteRaw = String(formData.get("minute") ?? "").trim();
  const minute =
    minuteRaw === "" ? null : Number.parseInt(minuteRaw, 10);
  if (minute !== null && Number.isNaN(minute)) {
    throw new Error("Minute must be a number.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("observations")
    .update({
      minute,
      category,
      title,
      description: emptyToNull(formData.get("description")),
      importance: parseImportance(formData.get("importance")),
      recommendation: emptyToNull(formData.get("recommendation")),
    })
    .eq("id", observationId)
    .eq("match_id", matchId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}/matches/${matchId}`);
  revalidatePath(`/teams/${teamId}/report`);
  redirect(`/teams/${teamId}/matches/${matchId}`);
}

export async function deleteObservation(
  teamId: string,
  matchId: string,
  observationId: string
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("observations")
    .delete()
    .eq("id", observationId)
    .eq("match_id", matchId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}/matches/${matchId}`);
  revalidatePath(`/teams/${teamId}/report`);
}

export async function getObservationsForMatch(
  matchId: string
): Promise<Observation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("observations")
    .select("*")
    .eq("match_id", matchId)
    .order("minute", { ascending: true, nullsFirst: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Observation[];
}

export async function getObservationsForTeam(teamId: string) {
  const supabase = await createClient();
  const { data: matches, error: mErr } = await supabase
    .from("matches")
    .select("id, match_date, label")
    .eq("team_id", teamId);

  if (mErr) throw new Error(mErr.message);
  const ids = (matches ?? []).map((m) => m.id);
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from("observations")
    .select("*")
    .in("match_id", ids);

  if (error) throw new Error(error.message);
  const matchMeta = new Map(
    (matches ?? []).map((m) => [m.id, { match_date: m.match_date, label: m.label }])
  );

  return (data ?? []).map((o) => ({
    ...(o as Observation),
    match: matchMeta.get(o.match_id) ?? null,
  }));
}

function emptyToNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}
