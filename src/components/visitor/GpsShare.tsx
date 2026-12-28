"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

type Phase = "idle" | "requesting" | "preview" | "sending" | "sent" | "error";
type Coords = { latitude: number; longitude: number; accuracy: number; capturedAt: string };

// Renders only after GPS consent is accepted. The browser's own permission prompt
// is the explicit, per-device authorization; coordinates are previewed and only
// sent after the visitor confirms (PRD 5.4). The server also re-checks consent.
export function GpsShare({
  visitorToken,
  onEvent,
  onConsent,
}: {
  visitorToken: string | null;
  onEvent: (eventType: string) => void;
  onConsent?: () => Promise<void> | void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [coords, setCoords] = useState<Coords | null>(null);
  const [message, setMessage] = useState<string>("");

  const request = async () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setPhase("error");
      setMessage("Browser Anda tidak mendukung berbagi lokasi.");
      return;
    }
    // Record GPS consent before the browser prompt, so the server gate passes.
    await onConsent?.();
    setPhase("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onEvent("GPS_PERMISSION_GRANTED");
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          capturedAt: new Date(pos.timestamp).toISOString(),
        });
        setPhase("preview");
      },
      (err) => {
        setPhase("error");
        if (err.code === err.PERMISSION_DENIED) {
          onEvent("GPS_PERMISSION_DENIED");
          setMessage("Izin ditolak. Lokasi tidak dibagikan.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setMessage("Lokasi sedang tidak tersedia. Silakan coba lagi.");
        } else if (err.code === err.TIMEOUT) {
          setMessage("Waktu habis saat mengambil lokasi Anda. Silakan coba lagi.");
        } else {
          setMessage("Tidak bisa mendapatkan lokasi Anda.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const send = async () => {
    if (!coords) return;
    setPhase("sending");
    try {
      const res = await fetch("/api/location", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visitorToken, ...coords }),
      });
      if (res.ok) {
        setPhase("sent");
      } else {
        onEvent("GPS_DATA_SUBMISSION_FAILED");
        setPhase("error");
        const data = await res.json().catch(() => ({}));
        setMessage(
          data.error === "gps_consent_required"
            ? "Persetujuan GPS diperlukan sebelum mengirim."
            : "Tidak bisa mengirim lokasi Anda. Silakan coba lagi."
        );
      }
    } catch {
      onEvent("GPS_DATA_SUBMISSION_FAILED");
      setPhase("error");
      setMessage("Kesalahan jaringan saat mengirim lokasi Anda.");
    }
  };

  const retry = () => {
    setPhase("idle");
    setMessage("");
    setCoords(null);
  };

  if (phase === "sent") {
    return <p className="text-sm text-accent">Lokasi dibagikan. Terima kasih.</p>;
  }

  if (phase === "preview" && coords) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-fg">
          Latitude {coords.latitude.toFixed(5)}, Longitude {coords.longitude.toFixed(5)}
          <span className="text-muted"> (±{Math.round(coords.accuracy)} m)</span>
        </p>
        <p className="text-xs text-muted">Konfirmasi untuk mengirim koordinat ini ke sistem tes.</p>
        <div className="flex gap-2">
          <button type="button" onClick={send} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg">
            Kirim ke sistem
          </button>
          <button type="button" onClick={retry} className="rounded-md border border-line px-4 py-2 text-sm text-muted">
            Batal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={request}
        disabled={phase === "requesting" || phase === "sending" || !visitorToken}
        className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
      >
        <MapPin className="h-4 w-4" aria-hidden />
        {phase === "requesting" ? "Meminta…" : phase === "sending" ? "Mengirim…" : "Bagikan Lokasi"}
      </button>
      {phase === "error" && (
        <p className="text-sm text-red-400">
          {message}{" "}
          <button type="button" onClick={retry} className="underline">
            Coba lagi
          </button>
        </p>
      )}
    </div>
  );
}
