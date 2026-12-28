"use server";

import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/services/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

// Server actions are public POST endpoints, so each re-checks admin — the page
// guard alone is not enough. Writes use the service role after that check.
export async function createCampaign(formData: FormData) {
  if (!(await getAdminUser())) return;
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const description = String(formData.get("description") ?? "").trim() || null;
  await createAdminClient().from("campaigns").insert({ name, description, status: "active" });
  revalidatePath("/admin/campaigns");
}

export async function setCampaignStatus(formData: FormData) {
  if (!(await getAdminUser())) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || (status !== "active" && status !== "inactive")) return;
  await createAdminClient().from("campaigns").update({ status }).eq("id", id);
  revalidatePath("/admin/campaigns");
}
