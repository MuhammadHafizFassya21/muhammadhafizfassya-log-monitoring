import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/states";
import { DATA_CATEGORIES } from "@/lib/consent";
import { PRIVACY_NOTICE_VERSION } from "@/lib/branding";

export function PrivacyNotice() {
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-accent" aria-hidden />
        <h2 className="font-semibold text-fg">Pemberitahuan Privasi</h2>
        <span className="ml-auto text-xs text-muted">v{PRIVACY_NOTICE_VERSION}</span>
      </div>
      <p className="mb-3 text-sm text-muted">
        Ini adalah tes security-awareness yang terotorisasi. Kami mengumpulkan seminimal mungkin, menjelaskan setiap tujuan,
        dan meminta persetujuan eksplisit Anda. Data sensitif (GPS, kamera) hanya dipakai setelah Anda bertindak dan browser Anda meminta izin.
      </p>
      <p className="mb-2 text-sm font-medium text-fg">Data yang mungkin diproses:</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
        {DATA_CATEGORIES.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        Kami tidak mencuri kredensial, menjalankan kamera di latar belakang, mengambil gambar diam-diam, atau mengumpulkan GPS tanpa tindakan Anda.
      </p>
    </Card>
  );
}
