import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/admin/Sidebar";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { Card } from "@/components/ui/states";

// Server-side guard. Middleware already blocks unauthenticated users; here we also
// enforce the admin ROLE (not a frontend-only check — RLS backs it at the DB).
export default async function ProtectedAdminLayout({ children }: LayoutProps<"/admin">) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = profile?.role === "admin" || profile?.role === "owner";
  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
        <Card>
          <h1 className="font-semibold text-fg">Tidak diizinkan</h1>
          <p className="mt-2 text-sm text-muted">
            {user.email} sudah masuk tetapi tidak punya role admin. Minta owner menambahkan Anda ke admin_profiles.
          </p>
          <div className="mt-4">
            <SignOutButton />
          </div>
        </Card>
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end border-b border-line px-4 py-3 md:px-8">
          <span className="mr-3 text-sm text-muted">{user.email}</span>
          <SignOutButton />
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
