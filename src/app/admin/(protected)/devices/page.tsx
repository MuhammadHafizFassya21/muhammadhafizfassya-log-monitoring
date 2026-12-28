import { getChartData } from "@/lib/services/dashboard";
import { DistributionChart } from "@/components/admin/Charts";
import { Card, EmptyState } from "@/components/ui/states";

export default async function DevicesPage() {
  const { devices, browsers, os } = await getChartData();
  const empty = devices.length === 0 && browsers.length === 0 && os.length === 0;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Intelijen Perangkat</h1>
      <p className="text-sm text-muted">Perangkat, browser, dan OS yang dilaporkan browser, diurai dari User-Agent. Bisa tidak lengkap atau dipalsukan.</p>

      {empty ? (
        <EmptyState title="Belum ada data perangkat" message="Buka link campaign untuk mencatat sesi." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h2 className="mb-4 font-semibold text-fg">Jenis perangkat</h2>
            <DistributionChart data={devices} />
          </Card>
          <Card>
            <h2 className="mb-4 font-semibold text-fg">Browser</h2>
            <DistributionChart data={browsers} />
          </Card>
          <Card>
            <h2 className="mb-4 font-semibold text-fg">Sistem operasi</h2>
            <DistributionChart data={os} />
          </Card>
        </div>
      )}
    </div>
  );
}
