"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { KeyPlayer, ThreatLevel } from "@/types/database";

const threats: ThreatLevel[] = ["low", "medium", "high"];

function parseThreat(v: FormDataEntryValue | null): ThreatLevel {
  const s = String(v ?? "medium");
  return threats.includes(s as ThreatLevel) ? (s as ThreatLevel) : "medium";
}

export async function createKeyPlayer(teamId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required.");

  const supabase = await createClient();
  const { error } = await supabase.from("key_players").insert({
    team_id: teamId,
    name,
    position: emptyToNull(formData.get("position")),
    notes: emptyToNull(formData.get("notes")),
    threat: parseThreat(formData.get("threat")),
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
}

export async function updateKeyPlayer(
  teamId: string,
  playerId: string,
  formData: FormData
) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("key_players")
    .update({
      name,
      position: emptyToNull(formData.get("position")),
      notes: emptyToNull(formData.get("notes")),
      threat: parseThreat(formData.get("threat")),
    })
    .eq("id", playerId)
    .eq("team_id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
}

export async function deleteKeyPlayer(teamId: string, playerId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("key_players")
    .delete()
    .eq("id", playerId)
    .eq("team_id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
}

export async function getKeyPlayers(teamId: string): Promise<KeyPlayer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("key_players")
    .select("*")
    .eq("team_id", teamId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as KeyPlayer[];
}

function emptyToNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}
