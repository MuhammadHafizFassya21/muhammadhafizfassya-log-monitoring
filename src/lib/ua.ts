// shortcut: heuristic UA parsing (device_type/browser/os), good enough for a
// dashboard summary; upgrade to a UA library if exact versions are ever needed.
// Browser-reported and may be inaccurate (PRD 5.2). Order of checks matters.

export type DeviceType = "desktop" | "tablet" | "mobile";
export type UaInfo = { deviceType: DeviceType; browser: string; os: string };

export function parseUserAgent(ua: string | null | undefined): UaInfo {
  const s = ua ?? "";

  const isTablet = /iPad|Tablet|PlayBook|Silk|Kindle|(Android(?!.*Mobile))/i.test(s);
  const isMobile = /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|BlackBerry|Opera Mini/i.test(s);
  const deviceType: DeviceType = isTablet ? "tablet" : isMobile ? "mobile" : "desktop";

  const os =
    /Windows NT/i.test(s) ? "Windows" :
    /Android/i.test(s) ? "Android" :
    /(iPhone|iPad|iPod)/i.test(s) ? "iOS" :
    /Mac OS X/i.test(s) ? "macOS" :
    /CrOS/i.test(s) ? "ChromeOS" :
    /Linux/i.test(s) ? "Linux" : "Unknown";

  const browser =
    /Edg\//i.test(s) ? "Edge" :
    /(OPR\/|Opera)/i.test(s) ? "Opera" :
    /SamsungBrowser/i.test(s) ? "Samsung Internet" :
    /Firefox\//i.test(s) ? "Firefox" :
    /Chrome\//i.test(s) ? "Chrome" :
    /Safari\//i.test(s) ? "Safari" : "Unknown";

  return { deviceType, browser, os };
}
