import { getGeoDistributions } from "@/lib/services/dashboard";
import { DistributionChart } from "@/components/admin/Charts";
import { Card, EmptyState } from "@/components/ui/states";

export default async function IpIntelPage() {
  const { countries, cities, isps, recent } = await getGeoDistributions();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Intelijen IP</h1>
      <p className="text-sm text-muted">
        <strong>Perkiraan</strong> lokasi berbasis IP (bukan GPS), diselesaikan di server. Akurasi bervariasi; VPN dan jaringan
        seluler membuatnya meleset. IP mentah dianonimkan setelah 30 hari.
      </p>

      {recent.length === 0 ? (
        <EmptyState title="Belum ada data IP" message="Buka link campaign untuk mencatat sesi." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h2 className="mb-4 font-semibold text-fg">Negara</h2>
              <DistributionChart data={countries} />
            </Card>
            <Card>
              <h2 className="mb-4 font-semibold text-fg">Kota</h2>
              <DistributionChart data={cities} />
            </Card>
            <Card className="md:col-span-2">
              <h2 className="mb-4 font-semibold text-fg">ISP / jaringan</h2>
              <DistributionChart data={isps} />
            </Card>
          </div>

          <Card className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-left text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">IP</th>
                  <th className="px-4 py-3 font-medium">Negara</th>
                  <th className="px-4 py-3 font-medium">Kota</th>
                  <th className="px-4 py-3 font-medium">ISP</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id} className="border-b border-line/50 last:border-0">
                    <td className="px-4 py-3 text-muted">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3 text-fg">{r.ip_address ?? "— (dianonimkan)"}</td>
                    <td className="px-4 py-3 text-muted">{r.country ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{[r.city, r.region].filter(Boolean).join(", ") || "—"}</td>
                    <td className="px-4 py-3 text-muted">{r.isp ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
