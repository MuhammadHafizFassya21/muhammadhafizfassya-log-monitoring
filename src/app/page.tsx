import Link from "next/link";
import { BRAND } from "@/lib/branding";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6">
      <span className="font-mono text-sm font-semibold tracking-wider text-accent">{BRAND.name}</span>
      <h1 className="mt-2 text-2xl font-semibold text-fg">{BRAND.tagline}</h1>
      <p className="mt-3 text-sm text-muted">
        Platform monitoring security-awareness berbasis persetujuan. Pengunjung membuka link campaign; admin meninjau hasilnya.
      </p>
      <Link
        href="/admin"
        className="mt-6 inline-flex w-fit rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg"
      >
        Buka Dashboard Admin
      </Link>
    </main>
  );
}
