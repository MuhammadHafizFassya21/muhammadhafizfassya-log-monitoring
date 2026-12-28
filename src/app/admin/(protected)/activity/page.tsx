import Link from "next/link";
import { getRecentActivity } from "@/lib/services/dashboard";
import { Card, EmptyState } from "@/components/ui/states";

export default async function ActivityPage() {
  const rows = await getRecentActivity(150);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Linimasa Aktivitas</h1>
      <p className="text-sm text-muted">{rows.length} event terbaru dari semua sesi (terbaru di atas).</p>

      {rows.length === 0 ? (
        <EmptyState title="Belum ada aktivitas" message="Event dicatat saat pengunjung membuka link, memberi persetujuan, dan membagikan data." />
      ) : (
        <Card>
          <ol className="relative space-y-4 border-l border-line pl-5">
            {rows.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden />
                <p className="text-sm text-fg">{a.event_type}</p>
                <p className="text-xs text-muted">
                  {new Date(a.created_at).toLocaleString()} ·{" "}
                  <Link href={`/admin/visitors/${a.session_id}`} className="text-accent hover:underline">sesi</Link>
                </p>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
