"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import { cameraErrorMessage } from "@/lib/camera";

type Phase = "idle" | "starting" | "live" | "error";

// Transparent camera permission test (PRD 5.6). Local preview ONLY. This component
// deliberately NEVER captures a frame, draws to a canvas, records, or uploads
// anything — it just opens the stream and shows it, then releases it on Stop or
// when the visitor leaves. Only permission/test events are logged (no image data).
export function CameraTest({ onEvent, onConsent }: { onEvent: (eventType: string) => void; onConsent?: () => Promise<void> | void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  // Release the camera if the visitor navigates away or the component unmounts.
  useEffect(() => () => stopTracks(), [stopTracks]);

  // Attach the stream once the <video> is mounted (phase === "live").
  useEffect(() => {
    if (phase === "live" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [phase]);

  const start = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setPhase("error");
      setMessage("Browser Anda tidak mendukung akses kamera.");
      return;
    }
    setPhase("starting");
    await onConsent?.();
    onEvent("CAMERA_TEST_STARTED");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      onEvent("CAMERA_PERMISSION_GRANTED");
      setPhase("live");
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") onEvent("CAMERA_PERMISSION_DENIED");
      setPhase("error");
      setMessage(cameraErrorMessage(name));
    }
  };

  const stop = () => {
    stopTracks();
    onEvent("CAMERA_TEST_STOPPED");
    setPhase("idle");
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Preview lokal saja — tidak ada yang diambil, direkam, atau dikirim ke mana pun.
      </p>

      {phase === "live" && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full max-w-sm rounded-lg border border-line bg-black"
        />
      )}

      {phase !== "live" ? (
        <button
          type="button"
          onClick={start}
          disabled={phase === "starting"}
          className="inline-flex items-center gap-2 rounded-md border border-line px-4 py-2 text-sm font-medium text-fg hover:border-accent2 disabled:opacity-60"
        >
          <Camera className="h-4 w-4" aria-hidden />
          {phase === "starting" ? "Memulai…" : "Mulai Tes Kamera"}
        </button>
      ) : (
        <button
          type="button"
          onClick={stop}
          className="inline-flex items-center gap-2 rounded-md bg-line px-4 py-2 text-sm font-medium text-fg"
        >
          <CameraOff className="h-4 w-4" aria-hidden /> Hentikan Kamera
        </button>
      )}

      {phase === "error" && <p className="text-sm text-red-400">{message}</p>}
    </div>
  );
}
