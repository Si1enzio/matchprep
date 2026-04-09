import type {
  ImportanceLevel,
  ObservationCategory,
  SetPieceKind,
  ThreatLevel,
} from "@/types/database";

export const observationCategoryLabels: Record<ObservationCategory, string> =
  {
    identity: "Identity",
    strength: "Strength",
    weakness: "Weakness",
    pressing: "Pressing",
    attacking: "Attacking",
    set_piece: "Set piece",
  };

export const importanceLabels: Record<ImportanceLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const threatLabels: Record<ThreatLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const setPieceKindLabels: Record<SetPieceKind, string> = {
  corner_attack: "Corner (attack)",
  corner_defend: "Corner (defend)",
  free_kick: "Free kick",
  throw_in: "Throw-in",
  penalty: "Penalty",
  other: "Other",
};

export type ReportSectionKey =
  | "identity"
  | "strengths"
  | "weaknesses"
  | "pressing"
  | "attacking"
  | "setPieces";

export const reportSectionByCategory: Record<
  ObservationCategory,
  { title: string; reportKey: ReportSectionKey }
> = {
  identity: { title: "Opponent identity", reportKey: "identity" },
  strength: { title: "Strengths", reportKey: "strengths" },
  weakness: { title: "Weaknesses", reportKey: "weaknesses" },
  pressing: { title: "Pressing plan", reportKey: "pressing" },
  attacking: { title: "Attacking plan", reportKey: "attacking" },
  set_piece: { title: "Set-piece notes", reportKey: "setPieces" },
};

export const reportSectionTitles: Record<ReportSectionKey, string> = {
  identity: "Opponent identity",
  strengths: "Strengths",
  weaknesses: "Weaknesses",
  pressing: "Pressing plan",
  attacking: "Attacking plan",
  setPieces: "Set-piece warnings (from observations)",
};
