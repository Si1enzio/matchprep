"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ImportanceLevel, SetPiece, SetPieceKind } from "@/types/database";

const kinds: SetPieceKind[] = [
  "corner_attack",
  "corner_defend",
  "free_kick",
  "throw_in",
  "penalty",
  "other",
];

const importances: ImportanceLevel[] = ["low", "medium", "high", "critical"];

function parseKind(v: FormDataEntryValue | null): SetPieceKind {
  const s = String(v ?? "other");
  return kinds.includes(s as SetPieceKind) ? (s as SetPieceKind) : "other";
}

function parseRisk(v: FormDataEntryValue | null): ImportanceLevel {
  const s = String(v ?? "medium");
  return importances.includes(s as ImportanceLevel)
    ? (s as ImportanceLevel)
    : "medium";
}

export async function createSetPiece(teamId: string, formData: FormData) {
  const notes = String(formData.get("notes") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase.from("set_pieces").insert({
    team_id: teamId,
    kind: parseKind(formData.get("kind")),
    label: emptyToNull(formData.get("label")),
    notes,
    risk: parseRisk(formData.get("risk")),
  });

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
  revalidatePath(`/teams/${teamId}/report`);
}

export async function updateSetPiece(
  teamId: string,
  setPieceId: string,
  formData: FormData
) {
  const notes = String(formData.get("notes") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase
    .from("set_pieces")
    .update({
      kind: parseKind(formData.get("kind")),
      label: emptyToNull(formData.get("label")),
      notes,
      risk: parseRisk(formData.get("risk")),
    })
    .eq("id", setPieceId)
    .eq("team_id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
  revalidatePath(`/teams/${teamId}/report`);
}

export async function deleteSetPiece(teamId: string, setPieceId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("set_pieces")
    .delete()
    .eq("id", setPieceId)
    .eq("team_id", teamId);

  if (error) throw new Error(error.message);
  revalidatePath(`/teams/${teamId}`);
  revalidatePath(`/teams/${teamId}/report`);
}

export async function getSetPieces(teamId: string): Promise<SetPiece[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("set_pieces")
    .select("*")
    .eq("team_id", teamId)
    .order("sort_order", { ascending: true })
    .order("kind", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as SetPiece[];
}

function emptyToNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}
