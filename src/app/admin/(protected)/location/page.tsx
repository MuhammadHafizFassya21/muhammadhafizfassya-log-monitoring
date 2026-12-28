import Link from "next/link";
import { getAllLocations } from "@/lib/services/dashboard";
import { LocationMap } from "@/components/admin/LocationMap";
import { googleMapsUrl } from "@/lib/maps";
import { Card, EmptyState } from "@/components/ui/states";

export default async function LocationPage() {
  const points = await getAllLocations();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Intelijen Lokasi</h1>
      <p className="text-sm text-muted">
        Koordinat GPS yang dibagikan pengunjung <strong>secara eksplisit</strong> — tidak pernah dikumpulkan tanpa persetujuan tercatat. {points.length} titik.
      </p>

      {points.length === 0 ? (
        <EmptyState title="Belum ada lokasi dibagikan" message="Muncul saat pengunjung menyetujui dan membagikan GPS." />
      ) : (
        <>
          <Card>
            <LocationMap points={points.map((p) => ({ latitude: p.latitude, longitude: p.longitude, accuracy: p.accuracy }))} />
          </Card>

          <Card className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-left text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Koordinat</th>
                  <th className="px-4 py-3 font-medium">Akurasi</th>
                  <th className="px-4 py-3 font-medium">Tautan</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p) => (
                  <tr key={p.id} className="border-b border-line/50 last:border-0">
                    <td className="px-4 py-3 text-muted">{new Date(p.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3 text-fg">{p.latitude.toFixed(5)}, {p.longitude.toFixed(5)}</td>
                    <td className="px-4 py-3 text-muted">{p.accuracy ? `±${Math.round(p.accuracy)} m` : "—"}</td>
                    <td className="px-4 py-3">
                      <a href={googleMapsUrl(p.latitude, p.longitude)} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Maps</a>
                      <span className="px-2 text-line">·</span>
                      <Link href={`/admin/visitors/${p.session_id}`} className="text-accent hover:underline">Sesi</Link>
                    </td>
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
