import { createClient } from "@/lib/supabase/server";

export async function getDashboardCounts() {
  const supabase = await createClient();

  const [teams, matches, observations] = await Promise.all([
    supabase.from("teams").select("id", { count: "exact", head: true }),
    supabase.from("matches").select("id", { count: "exact", head: true }),
    supabase.from("observations").select("id", { count: "exact", head: true }),
  ]);

  return {
    teams: teams.count ?? 0,
    matches: matches.count ?? 0,
    observations: observations.count ?? 0,
  };
}
