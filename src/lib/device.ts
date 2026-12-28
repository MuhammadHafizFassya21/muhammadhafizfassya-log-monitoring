// Client-only device metadata (browser-reported). UA-derived fields are parsed
// server-side from the request header, so we only send what headers don't carry.
export type DeviceMetadata = {
  screenWidth?: number;
  screenHeight?: number;
  devicePixelRatio?: number;
  language?: string;
  timezone?: string;
};

export function collectDeviceMetadata(): DeviceMetadata {
  if (typeof window === "undefined") return {};
  let timezone: string | undefined;
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timezone = undefined;
  }
  return {
    screenWidth: window.screen?.width,
    screenHeight: window.screen?.height,
    devicePixelRatio: window.devicePixelRatio,
    language: navigator.language,
    timezone,
  };
}
