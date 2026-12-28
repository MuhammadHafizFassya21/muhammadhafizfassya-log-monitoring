// Maps a getUserMedia DOMException name to a visitor-facing message (PRD 5.6).
export function cameraErrorMessage(name: string): string {
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Izin ditolak. Kamera tidak dijalankan.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "Tidak ada kamera yang ditemukan di perangkat ini.";
    case "NotReadableError":
    case "TrackStartError":
      return "Kamera sedang dipakai aplikasi lain.";
    case "OverconstrainedError":
      return "Tidak ada kamera yang cocok dengan pengaturan yang diminta.";
    default:
      return "Tidak bisa mengakses kamera.";
  }
}
