import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createVisitorSession } from "@/lib/services/visitors";
import { recordConsent, hasGpsConsent } from "@/lib/services/consent";
import { storeLocation } from "@/lib/services/location";
import { createAdminClient } from "@/lib/supabase/admin";

// Integration: exercises the real GPS data path against Supabase. Runs only when
// the service role env is present; skips otherwise (reported as "needs config").
const hasEnv = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

describe.skipIf(!hasEnv)("GPS data path (integration)", () => {
  let campaignId = "";
  let token = "";

  beforeAll(async () => {
    const admin = createAdminClient();
    const { data } = await admin
      .from("campaigns")
      .insert({ name: "it-gps-path", status: "active" })
      .select("id")
      .single();
    campaignId = data!.id as string;
    token = (await createVisitorSession({ campaignId }, "vitest-UA", null)).visitorToken;
  });

  afterAll(async () => {
    if (campaignId) await createAdminClient().from("campaigns").delete().eq("id", campaignId);
  });

  it("blocks GPS before consent", async () => {
    expect(await hasGpsConsent(token)).toBe(false);
  });

  it("allows and stores GPS after consent", async () => {
    await recordConsent(token, "gps", "accepted", "1.0");
    expect(await hasGpsConsent(token)).toBe(true);

    const res = await storeLocation(
      token,
      { latitude: -6.9533, longitude: 107.6372, accuracy: 12 },
      new Date().toISOString()
    );
    expect(res.ok).toBe(true);
  });
});
