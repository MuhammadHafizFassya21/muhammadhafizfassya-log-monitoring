import Link from "next/link";
import { getCampaignsWithCounts } from "@/lib/services/dashboard";
import { Card, EmptyState, StatusBadge } from "@/components/ui/states";
import { createCampaign, setCampaignStatus } from "./actions";

const STATUS_LABEL: Record<string, string> = { active: "aktif", inactive: "nonaktif" };

export default async function CampaignsPage() {
  const campaigns = await getCampaignsWithCounts();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Manajemen Campaign</h1>
      <p className="text-sm text-muted">Tiap campaign punya link pengunjung sendiri: <code className="text-accent">/visit/&lt;id&gt;</code>. Hanya campaign aktif yang menerima pengunjung.</p>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Campaign baru</h2>
        <form action={createCampaign} className="flex flex-wrap items-end gap-3">
          <label className="text-sm text-muted">
            Nama
            <input name="name" required maxLength={120} className="mt-1 block w-56 rounded-md border border-line bg-bg px-3 py-1.5 text-sm text-fg" />
          </label>
          <label className="text-sm text-muted">
            Deskripsi
            <input name="description" maxLength={300} className="mt-1 block w-72 rounded-md border border-line bg-bg px-3 py-1.5 text-sm text-fg" />
          </label>
          <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg">Buat</button>
        </form>
      </Card>

      {campaigns.length === 0 ? (
        <EmptyState title="Belum ada campaign" message="Buat satu di atas untuk mendapat link pengunjung." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Pengunjung</th>
                <th className="px-4 py-3 font-medium">Link pengunjung</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-line/50 last:border-0 align-middle">
                  <td className="px-4 py-3">
                    <p className="text-fg">{c.name}</p>
                    {c.description && <p className="text-xs text-muted">{c.description}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={c.status === "active" ? "success" : "neutral"}>{STATUS_LABEL[c.status] ?? c.status}</StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-muted">{c.visitors}</td>
                  <td className="px-4 py-3">
                    <Link href={`/visit/${c.id}`} target="_blank" className="text-accent hover:underline">/visit/{c.id.slice(0, 8)}…</Link>
                  </td>
                  <td className="px-4 py-3">
                    <form action={setCampaignStatus}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="status" value={c.status === "active" ? "inactive" : "active"} />
                      <button type="submit" className="rounded-md border border-line px-3 py-1.5 text-xs text-fg hover:border-accent">
                        {c.status === "active" ? "Jeda" : "Aktifkan"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
