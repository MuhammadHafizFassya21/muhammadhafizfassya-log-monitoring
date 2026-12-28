// Separate consent purposes (PRD 5.6 / 7.3). Shared by visitor UI and backend.
export const CONSENT_PURPOSES = {
  analytics: {
    label: "Analitik perangkat & sesi",
    desc: "Metadata dari browser (jenis perangkat, OS, browser, ukuran layar, zona waktu, bahasa) dan token sesi acak.",
  },
  gps: {
    label: "Lokasi presisi (GPS)",
    desc: "Geolokasi dari browser Anda, hanya setelah Anda menekan Bagikan Lokasi dan menyetujui izin browser. Anda mengonfirmasi dulu sebelum apa pun dikirim.",
  },
  camera_test: {
    label: "Tes izin kamera",
    desc: "Preview kamera lokal untuk memverifikasi alur izin. Tidak ada yang diambil, direkam, atau diunggah.",
  },
} as const;

export type ConsentPurpose = keyof typeof CONSENT_PURPOSES;
export const CONSENT_PURPOSE_KEYS = Object.keys(CONSENT_PURPOSES) as ConsentPurpose[];

// What the privacy notice discloses (PRD 4.1 #5).
export const DATA_CATEGORIES = [
  "Metadata perangkat & software dari browser (bisa tidak lengkap atau tidak akurat)",
  "Alamat IP publik dan PERKIRAAN lokasi berbasis IP (bukan GPS) — diproses di server untuk keperluan keamanan",
  "Koordinat GPS — hanya jika Anda membagikannya secara eksplisit",
  "Pilihan persetujuan dan event aktivitas dasar (dibuka, diterima, ditolak)",
] as const;
