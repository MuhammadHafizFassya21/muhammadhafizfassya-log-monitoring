import { z } from "zod";
import { UUID_RE } from "./uuid";

// POST /api/visitors — campaignId + client-only device bits (UA parsed server-side).
export const visitorCreateSchema = z.object({
  campaignId: z.string().regex(UUID_RE),
  screenWidth: z.number().int().positive().max(100000).optional(),
  screenHeight: z.number().int().positive().max(100000).optional(),
  devicePixelRatio: z.number().positive().max(10).optional(),
  language: z.string().max(35).optional(),
  timezone: z.string().max(64).optional(),
});
export type VisitorCreateInput = z.infer<typeof visitorCreateSchema>;

// POST /api/activity — eventType membership is checked separately (activity-events).
export const activitySchema = z.object({
  visitorToken: z.string().min(10).max(100),
  eventType: z.string().min(1).max(64),
  metadata: z.unknown().optional(),
});

// POST /api/consent — consentType/consentStatus membership checked in the handler.
export const consentSchema = z.object({
  visitorToken: z.string().min(10).max(100),
  consentType: z.string().min(1).max(32),
  consentStatus: z.string().min(1).max(16),
  noticeVersion: z.string().max(20).optional(),
});

// POST /api/location — numeric ranges validated with isValidCoordinate; capturedAt
// validated with validateCapturedAt (kept out of zod for version stability).
export const locationSchema = z.object({
  visitorToken: z.string().min(10).max(100),
  latitude: z.number(),
  longitude: z.number(),
  accuracy: z.number(),
  capturedAt: z.string().max(40).optional(),
});
