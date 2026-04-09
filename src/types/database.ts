export type ObservationCategory =
  | "identity"
  | "strength"
  | "weakness"
  | "pressing"
  | "attacking"
  | "set_piece";

export type ImportanceLevel = "low" | "medium" | "high" | "critical";

export type ThreatLevel = "low" | "medium" | "high";

export type SetPieceKind =
  | "corner_attack"
  | "corner_defend"
  | "free_kick"
  | "throw_in"
  | "penalty"
  | "other";

export type Team = {
  id: string;
  name: string;
  short_name: string | null;
  league: string | null;
  identity_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Match = {
  id: string;
  team_id: string;
  match_date: string;
  competition: string | null;
  venue: string | null;
  label: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Observation = {
  id: string;
  match_id: string;
  minute: number | null;
  category: ObservationCategory;
  title: string;
  description: string | null;
  importance: ImportanceLevel;
  recommendation: string | null;
  created_at: string;
  updated_at: string;
};

export type KeyPlayer = {
  id: string;
  team_id: string;
  name: string;
  position: string | null;
  notes: string | null;
  threat: ThreatLevel;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type SetPiece = {
  id: string;
  team_id: string;
  kind: SetPieceKind;
  label: string | null;
  notes: string;
  risk: ImportanceLevel;
  sort_order: number;
  created_at: string;
  updated_at: string;
};
