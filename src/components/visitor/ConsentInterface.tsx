import { CONSENT_PURPOSES, CONSENT_PURPOSE_KEYS, type ConsentPurpose } from "@/lib/consent";
import { Card, StatusBadge } from "@/components/ui/states";

export type ConsentChoice = "pending" | "accepted" | "declined";
export type ConsentState = Record<ConsentPurpose, ConsentChoice>;

export const INITIAL_CONSENT: ConsentState = {
  analytics: "pending",
  gps: "pending",
  camera_test: "pending",
};

const CHOICE_LABEL: Record<ConsentChoice, string> = {
  pending: "menunggu",
  accepted: "diizinkan",
  declined: "ditolak",
};

export function ConsentInterface({
  value,
  onChange,
}: {
  value: ConsentState;
  onChange: (purpose: ConsentPurpose, choice: ConsentChoice) => void;
}) {
  return (
    <Card>
      <h2 className="mb-1 font-semibold text-fg">Persetujuan Anda</h2>
      <p className="mb-4 text-sm text-muted">Pilih secara terpisah untuk tiap tujuan. Anda boleh menolak salah satunya.</p>
      <div className="space-y-3">
        {CONSENT_PURPOSE_KEYS.map((key) => {
          const p = CONSENT_PURPOSES[key];
          const choice = value[key];
          return (
            <div key={key} className="rounded-lg border border-line p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-fg">{p.label}</p>
                  <p className="mt-1 text-sm text-muted">{p.desc}</p>
                </div>
                <StatusBadge tone={choice === "accepted" ? "success" : choice === "declined" ? "error" : "neutral"}>
                  {CHOICE_LABEL[choice]}
                </StatusBadge>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => onChange(key, "accepted")}
                  aria-pressed={choice === "accepted"}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    choice === "accepted" ? "bg-accent text-bg" : "border border-line text-fg hover:border-accent"
                  }`}
                >
                  Izinkan
                </button>
                <button
                  type="button"
                  onClick={() => onChange(key, "declined")}
                  aria-pressed={choice === "declined"}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    choice === "declined" ? "bg-line text-fg" : "border border-line text-muted hover:border-red-500/50"
                  }`}
                >
                  Tolak
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
