import { notFound } from "next/navigation";
import Link from "next/link";
import { getSessionDetail } from "@/lib/services/dashboard";
import { googleMapsUrl } from "@/lib/maps";
import { LocationMap } from "@/components/admin/LocationMap";
import { Card, StatusBadge } from "@/components/ui/states";
import { CONSENT_PURPOSES, type ConsentPurpose } from "@/lib/consent";

const str = (v: unknown): string => (v === null || v === undefined || v === "" ? "—" : String(v));
const CONSENT_STATUS: Record<string, string> = { accepted: "diterima", declined: "ditolak" };
const purposeLabel = (t: string): string => CONSENT_PURPOSES[t as ConsentPurpose]?.label ?? t;

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-0.5 break-words text-sm text-fg">{value}</p>
    </div>
  );
}

export default async function VisitorDetail({ params }: PageProps<"/admin/visitors/[id]">) {
  const { id } = await params;
  const detail = await getSessionDetail(id);
  if (!detail) notFound();

  const s = detail.session;
  const loc = detail.location;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/visitors" className="text-sm text-accent hover:underline">← Log Pengunjung</Link>
        <h1 className="mt-1 text-xl font-semibold text-fg">Sesi pengunjung</h1>
        <p className="text-sm text-muted">{str(s.id)} · {new Date(str(s.created_at)).toLocaleString()}</p>
      </div>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Perangkat &amp; browser</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Field label="Perangkat" value={str(s.device_type)} />
          <Field label="OS" value={str(s.operating_system)} />
          <Field label="Browser" value={str(s.browser)} />
          <Field label="Layar" value={s.screen_width ? `${str(s.screen_width)}×${str(s.screen_height)}` : "—"} />
          <Field label="Zona waktu" value={str(s.timezone)} />
          <Field label="Bahasa" value={str(s.language)} />
        </div>
        <p className="mt-4 text-xs text-muted">User-Agent: {str(s.user_agent)}</p>
        <p className="mt-1 text-xs text-muted">Dilaporkan browser; bisa tidak lengkap atau tidak akurat.</p>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Intelijen IP <span className="text-xs font-normal text-muted">(perkiraan berbasis IP, bukan GPS)</span></h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Field label="IP" value={str(s.ip_address)} />
          <Field label="Negara" value={str(s.country)} />
          <Field label="Wilayah" value={str(s.region)} />
          <Field label="Kota" value={str(s.city)} />
          <Field label="ISP" value={str(s.isp)} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Persetujuan</h2>
        {detail.consents.length === 0 ? (
          <p className="text-sm text-muted">Tidak ada pilihan persetujuan tercatat.</p>
        ) : (
          <ul className="space-y-2">
            {detail.consents.map((c, i) => (
              <li key={i} className="flex items-center justify-between text-sm">
                <span className="text-fg">{purposeLabel(c.consent_type)}</span>
                <span className="flex items-center gap-3">
                  <StatusBadge tone={c.consent_status === "accepted" ? "success" : "error"}>{CONSENT_STATUS[c.consent_status] ?? c.consent_status}</StatusBadge>
                  <span className="text-muted">{new Date(c.created_at).toLocaleString()}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Lokasi GPS</h2>
        {!loc ? (
          <p className="text-sm text-muted">Tidak ada koordinat GPS yang dibagikan.</p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Field label="Latitude" value={String(loc.latitude)} />
              <Field label="Longitude" value={String(loc.longitude)} />
              <Field label="Akurasi" value={loc.accuracy ? `±${Math.round(loc.accuracy)} m` : "—"} />
              <Field label="Sumber" value={loc.source} />
              <Field label="Diambil" value={loc.captured_at ? new Date(loc.captured_at).toLocaleString() : "—"} />
              <Field label="Diterima" value={new Date(loc.created_at).toLocaleString()} />
            </div>
            <a
              href={googleMapsUrl(loc.latitude, loc.longitude)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg"
            >
              Buka di Google Maps
            </a>
            <LocationMap points={[{ latitude: loc.latitude, longitude: loc.longitude, accuracy: loc.accuracy }]} />
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-fg">Linimasa aktivitas</h2>
        {detail.activity.length === 0 ? (
          <p className="text-sm text-muted">Tidak ada aktivitas tercatat.</p>
        ) : (
          <ol className="relative space-y-4 border-l border-line pl-5">
            {detail.activity.map((a, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden />
                <p className="text-sm text-fg">{a.event_type}</p>
                <p className="text-xs text-muted">{new Date(a.created_at).toLocaleString()}</p>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
