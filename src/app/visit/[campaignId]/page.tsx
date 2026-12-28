import { notFound } from "next/navigation";
import { VisitorFlow } from "@/components/visitor/VisitorFlow";
import { getActiveCampaign } from "@/lib/services/campaigns";
import { BRAND } from "@/lib/branding";

export default async function VisitPage({ params }: PageProps<"/visit/[campaignId]">) {
  const { campaignId } = await params;

  const campaign = await getActiveCampaign(campaignId);
  if (!campaign) notFound();

  return (
    <main className="min-h-dvh px-4 py-8">
      <header className="mx-auto mb-6 w-full max-w-2xl">
        <span className="font-mono text-sm font-semibold tracking-wider text-accent">{BRAND.name}</span>
        <p className="text-xs text-muted">{BRAND.tagline}</p>
      </header>
      <VisitorFlow
        campaignId={campaignId}
        campaignName={campaign.name}
        campaignDescription={campaign.description ?? ""}
      />
    </main>
  );
}
