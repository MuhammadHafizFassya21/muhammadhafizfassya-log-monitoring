import Link from "next/link";
import { getOverviewStats, listSessions, getChartData } from "@/lib/services/dashboard";
import { VisitorsOverTime, DistributionChart } from "@/components/admin/Charts";
import { Card, EmptyState } from "@/components/ui/states";

// PRD 6.2 — all figures come from the database (no hardcoded numbers).
export default async function AdminOverview() {
  const [stats, recent, charts] = await Promise.all([
    getOverviewStats(),
    listSessions({ limit: 8 }),
    getChartData(),
  ]);

  const cards: [string, number][] = [
    ["Total Pengunjung", stats.totalVisitors],
    ["Pengunjung Hari Ini", stats.todayVisitors],
    ["Persetujuan Diberikan", stats.consentGranted],
    ["Persetujuan Ditolak", stats.consentDeclined],
    ["Lokasi GPS Dibagikan", stats.gpsShared],
    ["Tes Kamera", stats.cameraTests],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Ringkasan</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-fg">{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Pengunjung (14 hari terakhir)</h2>
        <VisitorsOverTime data={charts.overTime} />
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold text-fg">Perangkat</h2>
          <DistributionChart data={charts.devices} />
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-fg">Browser</h2>
          <DistributionChart data={charts.browsers} />
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-fg">Sistem operasi</h2>
          <DistributionChart data={charts.os} />
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-fg">Persetujuan</h2>
          <DistributionChart
            data={[
              { name: "Diterima", count: stats.consentGranted },
              { name: "Ditolak", count: stats.consentDeclined },
            ]}
          />
        </Card>
      </div>

      <section>
        <h2 className="mb-3 font-semibold text-fg">Pengunjung terbaru</h2>
        {recent.rows.length === 0 ? (
          <EmptyState title="Belum ada pengunjung" message="Sesi muncul di sini setelah link campaign dibuka." />
        ) : (
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-left text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Perangkat</th>
                  <th className="px-4 py-3 font-medium">Browser</th>
                  <th className="px-4 py-3 font-medium">Lokasi (perkiraan)</th>
                </tr>
              </thead>
              <tbody>
                {recent.rows.map((s) => (
                  <tr key={s.id} className="border-b border-line/50 last:border-0 hover:bg-line/30">
                    <td className="px-4 py-3">
                      <Link href={`/admin/visitors/${s.id}`} className="text-accent hover:underline">
                        {new Date(s.created_at).toLocaleString()}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">{s.device_type ?? "—"} / {s.operating_system ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{s.browser ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{[s.city, s.country].filter(Boolean).join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>
    </div>
  );
}
