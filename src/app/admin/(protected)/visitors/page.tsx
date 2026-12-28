import Link from "next/link";
import { listSessions } from "@/lib/services/dashboard";
import { Card, EmptyState } from "@/components/ui/states";

const PAGE_SIZE = 25;

const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function VisitorsPage({ searchParams }: PageProps<"/admin/visitors">) {
  const sp = await searchParams;
  const page = Math.max(1, Number(one(sp.page) || "1") || 1);
  const from = one(sp.from);
  const to = one(sp.to);
  const offset = (page - 1) * PAGE_SIZE;

  const { rows, total } = await listSessions({ limit: PAGE_SIZE, offset, from: from || undefined, to: to || undefined });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageHref = (p: number) => {
    const u = new URLSearchParams();
    u.set("page", String(p));
    if (from) u.set("from", from);
    if (to) u.set("to", to);
    return `/admin/visitors?${u.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-fg">Log Pengunjung</h1>
        <span className="text-sm text-muted">{total} total</span>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4">
        <label className="text-sm text-muted">
          Dari
          <input type="date" name="from" defaultValue={from} className="mt-1 block rounded-md border border-line bg-bg px-3 py-1.5 text-sm text-fg" />
        </label>
        <label className="text-sm text-muted">
          Sampai
          <input type="date" name="to" defaultValue={to} className="mt-1 block rounded-md border border-line bg-bg px-3 py-1.5 text-sm text-fg" />
        </label>
        <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg">Filter</button>
        {(from || to) && (
          <Link href="/admin/visitors" className="rounded-md border border-line px-4 py-2 text-sm text-muted">Hapus</Link>
        )}
      </form>

      {rows.length === 0 ? (
        <EmptyState title="Belum ada pengunjung" message="Sesi muncul di sini setelah link campaign dibuka." />
      ) : (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-left text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                  <th className="px-4 py-3 font-medium">Perangkat</th>
                  <th className="px-4 py-3 font-medium">OS</th>
                  <th className="px-4 py-3 font-medium">Browser</th>
                  <th className="px-4 py-3 font-medium">Lokasi (perkiraan)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="border-b border-line/50 last:border-0 hover:bg-line/30">
                    <td className="px-4 py-3">
                      <Link href={`/admin/visitors/${s.id}`} className="text-accent hover:underline">
                        {new Date(s.created_at).toLocaleString()}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">{s.device_type ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{s.operating_system ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{s.browser ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{[s.city, s.country].filter(Boolean).join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Halaman {page} dari {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={pageHref(page - 1)} className="rounded-md border border-line px-3 py-1.5 text-fg hover:border-accent">
                  Sebelumnya
                </Link>
              )}
              {page < totalPages && (
                <Link href={pageHref(page + 1)} className="rounded-md border border-line px-3 py-1.5 text-fg hover:border-accent">
                  Berikutnya
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
