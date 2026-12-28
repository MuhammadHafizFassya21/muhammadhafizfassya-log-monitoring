import type { ReactNode } from "react";
import { Loader2, Inbox, AlertTriangle, CheckCircle2 } from "lucide-react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-surface p-5 ${className}`}>{children}</div>
  );
}

function StateBlock({ icon, title, message, action }: {
  icon: ReactNode; title: string; message?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-line bg-surface px-6 py-12 text-center">
      {icon}
      <p className="font-medium text-fg">{title}</p>
      {message && <p className="max-w-sm text-sm text-muted">{message}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ label = "Memuat…" }: { label?: string }) {
  return (
    <StateBlock
      icon={<Loader2 className="h-6 w-6 animate-spin text-accent" aria-hidden />}
      title={label}
    />
  );
}

export function EmptyState({ title = "Belum ada data", message, action }: {
  title?: string; message?: string; action?: ReactNode;
}) {
  return (
    <StateBlock icon={<Inbox className="h-6 w-6 text-muted" aria-hidden />} title={title} message={message} action={action} />
  );
}

export function ErrorState({ title = "Terjadi kesalahan", message, action }: {
  title?: string; message?: string; action?: ReactNode;
}) {
  return (
    <StateBlock icon={<AlertTriangle className="h-6 w-6 text-red-400" aria-hidden />} title={title} message={message} action={action} />
  );
}

export function SuccessState({ title = "Selesai", message, action }: {
  title?: string; message?: string; action?: ReactNode;
}) {
  return (
    <StateBlock icon={<CheckCircle2 className="h-6 w-6 text-accent" aria-hidden />} title={title} message={message} action={action} />
  );
}

type Tone = "neutral" | "success" | "error" | "pending";
const TONES: Record<Tone, string> = {
  neutral: "border-line text-muted",
  success: "border-accent/40 text-accent",
  error: "border-red-500/40 text-red-400",
  pending: "border-accent2/40 text-accent2",
};

export function StatusBadge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}
