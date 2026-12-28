"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const signOut = async () => {
    await createClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };
  return (
    <button
      type="button"
      onClick={signOut}
      className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm text-fg hover:border-accent"
    >
      <LogOut className="h-4 w-4" aria-hidden /> Keluar
    </button>
  );
}
