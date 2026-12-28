// Allowed activity events (PRD 5.7). The DB column is free text; the API only
// accepts these values.
export const ACTIVITY_EVENTS = [
  "VISIT_OPENED",
  "PRIVACY_NOTICE_VIEWED",
  "CONSENT_ACCEPTED",
  "CONSENT_DECLINED",
  "GPS_PERMISSION_GRANTED",
  "GPS_PERMISSION_DENIED",
  "GPS_DATA_SUBMITTED",
  "GPS_DATA_SUBMISSION_FAILED",
  "CAMERA_TEST_STARTED",
  "CAMERA_PERMISSION_GRANTED",
  "CAMERA_PERMISSION_DENIED",
  "CAMERA_TEST_STOPPED",
  "SESSION_COMPLETED",
] as const;

export type ActivityEvent = (typeof ACTIVITY_EVENTS)[number];

export const isActivityEvent = (x: string): x is ActivityEvent =>
  (ACTIVITY_EVENTS as readonly string[]).includes(x);
