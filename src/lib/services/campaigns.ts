import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/validation/uuid";

export type PublicCampaign = { id: string; name: string; description: string | null; status: string };

// Returns the campaign only if the id is a valid UUID and the campaign is active.
// Uses the service role (campaigns are not publicly readable under RLS), but only
// exposes name/description/status — nothing sensitive.
export async function getActiveCampaign(id: string): Promise<PublicCampaign | null> {
  if (!isUuid(id)) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("campaigns")
    .select("id, name, description, status")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();
  return (data as PublicCampaign | null) ?? null;
}
