import { FileDown } from "lucide-react";
import { Card } from "@/components/ui/states";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Laporan &amp; Ekspor</h1>
      <Card>
        <p className="text-sm text-muted">
          Ekspor sesi pengunjung sebagai CSV — mencakup perangkat, perkiraan lokasi IP, persetujuan yang diterima,
          status pengiriman GPS, dan koordinat yang dibagikan (jika pengunjung membagikannya). Kosongkan tanggal
          untuk mengekspor semua.
        </p>
        <form action="/api/admin/reports" method="get" className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-sm text-muted">
            Dari
            <input type="date" name="from" className="mt-1 block rounded-md border border-line bg-bg px-3 py-1.5 text-sm text-fg" />
          </label>
          <label className="text-sm text-muted">
            Sampai
            <input type="date" name="to" className="mt-1 block rounded-md border border-line bg-bg px-3 py-1.5 text-sm text-fg" />
          </label>
          <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg">
            <FileDown className="h-4 w-4" aria-hidden /> Unduh CSV
          </button>
        </form>
      </Card>
    </div>
  );
}
