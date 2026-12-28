import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Users, MonitorSmartphone, Globe, MapPin,
  Activity, Megaphone, FileDown, ShieldCheck,
} from "lucide-react";

// Admin sections (PRD 4.2). `ready` flags what exists; unbuilt sections render
// inert until their phase, so there are no dead links.
export type AdminNavItem = { key: string; label: string; href: string; icon: LucideIcon; ready: boolean };

export const ADMIN_NAV: AdminNavItem[] = [
  { key: "overview", label: "Ringkasan", href: "/admin", icon: LayoutDashboard, ready: true },
  { key: "visitors", label: "Log Pengunjung", href: "/admin/visitors", icon: Users, ready: true },
  { key: "devices", label: "Intelijen Perangkat", href: "/admin/devices", icon: MonitorSmartphone, ready: true },
  { key: "ip", label: "Intelijen IP", href: "/admin/ip", icon: Globe, ready: true },
  { key: "location", label: "Intelijen Lokasi", href: "/admin/location", icon: MapPin, ready: true },
  { key: "activity", label: "Linimasa Aktivitas", href: "/admin/activity", icon: Activity, ready: true },
  { key: "campaigns", label: "Manajemen Campaign", href: "/admin/campaigns", icon: Megaphone, ready: true },
  { key: "reports", label: "Laporan & Ekspor", href: "/admin/reports", icon: FileDown, ready: true },
  { key: "security", label: "Pengaturan Keamanan", href: "/admin/security", icon: ShieldCheck, ready: true },
];
