"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { PrivacyNotice } from "./PrivacyNotice";
import { GpsShare } from "./GpsShare";
import { CameraTest } from "./CameraTest";
import { collectDeviceMetadata } from "@/lib/device";
import { PRIVACY_NOTICE_VERSION } from "@/lib/branding";
import { Card } from "@/components/ui/states";

export function VisitorFlow({
  campaignId,
  campaignName,
  campaignDescription,
}: {
  campaignId: string;
  campaignName: string;
  campaignDescription: string;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const startedRef = useRef(false);

  // Create the session once on open (logs VISIT_OPENED server-side).
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    (async () => {
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ campaignId, ...collectDeviceMetadata() }),
        });
        if (res.ok) setToken((await res.json()).visitorToken);
      } catch {
        // Logging is best-effort; never block the page on it.
      }
    })();
  }, [campaignId]);

  const logEvent = (eventType: string, metadata?: Record<string, unknown>) => {
    if (!token) return;
    fetch("/api/activity", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ visitorToken: token, eventType, metadata }),
    }).catch(() => {});
  };

  // Records consent server-side; awaited before the sensitive action runs so the
  // server's consent gate passes. GPS/camera stay opt-in (one tap each).
  const recordConsent = async (consentType: "gps" | "camera_test") => {
    if (!token) return;
    await fetch("/api/consent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        visitorToken: token,
        consentType,
        consentStatus: "accepted",
        noticeVersion: PRIVACY_NOTICE_VERSION,
      }),
    }).catch(() => {});
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <Card>
        <p className="text-xs uppercase tracking-wide text-accent">Tes Keamanan</p>
        <h1 className="mt-1 text-xl font-semibold text-fg">{campaignName}</h1>
        {campaignDescription && <p className="mt-2 text-sm text-muted">{campaignDescription}</p>}
        <p className="mt-3 text-sm text-muted">
          Ini pengujian kesadaran keamanan. Metadata perangkat dasar dicatat saat halaman dibuka. Dengan menekan{" "}
          <strong className="text-fg">Bagikan Lokasi</strong>, Anda setuju membagikan lokasi GPS untuk tes ini — browser Anda
          akan meminta izin terlebih dahulu.
        </p>

        <div className="mt-4">
          <GpsShare visitorToken={token} onEvent={logEvent} onConsent={() => recordConsent("gps")} />
        </div>

        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="mt-4 inline-flex items-center gap-1 text-xs text-muted hover:text-fg"
        >
          {showDetails ? <ChevronUp className="h-3.5 w-3.5" aria-hidden /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden />}
          Detail privasi &amp; opsi lain
        </button>
      </Card>

      {showDetails && (
        <>
          <PrivacyNotice />
          <Card>
            <h2 className="mb-3 font-semibold text-fg">Tes izin kamera (opsional)</h2>
            <CameraTest onEvent={logEvent} onConsent={() => recordConsent("camera_test")} />
          </Card>
        </>
      )}
    </div>
  );
}
