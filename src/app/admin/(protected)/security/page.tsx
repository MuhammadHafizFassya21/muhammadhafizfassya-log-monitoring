import { ShieldCheck, Clock, Lock, Ban } from "lucide-react";
import { Card } from "@/components/ui/states";

const SECTIONS = [
  {
    icon: ShieldCheck,
    title: "Pengumpulan berbasis persetujuan",
    points: [
      "Tiap tujuan (analytics, GPS, tes kamera) disetujui terpisah; semuanya boleh ditolak.",
      "GPS hanya disimpan setelah persetujuan eksplisit yang tercatat — ditegakkan di server (bukan sekadar di UI).",
      "Tes kamera hanya preview lokal — tidak ada gambar yang diambil atau diunggah.",
    ],
  },
  {
    icon: Clock,
    title: "Retensi data",
    points: [
      "Alamat IP mentah pengunjung dianonimkan 30 hari setelah dikumpulkan.",
      "Berjalan harian via job database terjadwal (pg_cron, 03:00 UTC).",
      "Perkiraan geo berbasis IP (negara/wilayah/kota) tetap disimpan untuk agregat; IP mentah yang mengidentifikasi dibuang.",
    ],
  },
  {
    icon: Lock,
    title: "Kontrol akses",
    points: [
      "Semua tabel memakai Row Level Security Postgres; hanya admin yang bisa membaca data pengunjung.",
      "Pengecekan admin berjalan di database (is_admin), bukan di browser.",
      "API tulis publik mengenali sesi lewat token acak yang tak tertebak — bukan id berurutan.",
      "API tulis dibatasi rate dan memvalidasi tiap field (koordinat, timestamp, jenis event).",
    ],
  },
  {
    icon: Ban,
    title: "Yang tidak pernah dilakukan platform ini",
    points: [
      "Tidak ada pencurian kredensial/password atau phishing.",
      "Tidak ada pengambilan kamera/foto di latar belakang atau diam-diam.",
      "Tidak ada GPS diam-diam — lokasi perlu ketukan eksplisit dan izin browser.",
      "Tidak ada device fingerprinting.",
    ],
  },
];

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-fg">Pengaturan Keamanan</h1>
      <p className="text-sm text-muted">Postur privasi dan keamanan yang ditegakkan platform ini.</p>

      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <Card key={s.title}>
            <div className="mb-3 flex items-center gap-2">
              <s.icon className="h-5 w-5 text-accent" aria-hidden />
              <h2 className="font-semibold text-fg">{s.title}</h2>
            </div>
            <ul className="space-y-2 text-sm text-muted">
              {s.points.map((p, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-2 font-semibold text-fg">Disarankan (manual)</h2>
        <p className="text-sm text-muted">
          Aktifkan <strong>Leaked password protection</strong> di Supabase → Authentication → Policies. Ini pengaturan
          tingkat akun dan tidak bisa diubah dari sini.
        </p>
      </Card>
    </div>
  );
}
