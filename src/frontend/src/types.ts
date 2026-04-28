export interface LatLng {
  lat: number;
  lng: number;
}

export interface SavedLocation {
  name: string;
  address: string;
  location: LatLng;
}

export interface TrustedContact {
  name: string;
  phone: string;
  email: string;
}

export type TravelMode = "walking" | "cycling" | "transit";
export type AgeRange = "under18" | "18to30" | "31to60" | "over60";
export type IdentityGroup =
  | "woman"
  | "child"
  | "elderly"
  | "disability"
  | "other";

export interface UserProfile {
  displayName: string;
  travelMode: TravelMode;
  ageRange: AgeRange;
  identityGroup: IdentityGroup;
  savedLocations: SavedLocation[];
  trustedContacts: TrustedContact[];
}

export interface RouteSegment {
  from: LatLng;
  to: LatLng;
  streetName: string;
  lightingScore: number;
  crowdScore: number;
  safetyScore: number;
}

export type RouteId = string;

export interface Route {
  id: RouteId;
  origin: LatLng;
  destination: LatLng;
  waypoints: LatLng[];
  safetyScore: number;
  distanceMetres: number;
  estimatedSeconds: number;
  segments: RouteSegment[];
  createdAt: bigint;
}

export interface RouteHistoryEntry {
  routeId: RouteId;
  timestamp: bigint;
  origin: string;
  destination: string;
  safetyScore: number;
}

export type RatingId = string;
export type SafetyTag =
  | "well_lit"
  | "busy_street"
  | "police_nearby"
  | "cctv"
  | "dark_alley"
  | "isolated"
  | "unsafe_at_night"
  | "construction";

export interface SafetyRating {
  id: RatingId;
  location: LatLng;
  streetName: string;
  stars: number;
  tags: SafetyTag[];
  createdAt: bigint;
}

export interface LocationAggregate {
  location: LatLng;
  averageStars: number;
  totalRatings: number;
  topTags: SafetyTag[];
}

export type AlertId = string;

export interface EmergencyAlertView {
  id: AlertId;
  location: LatLng;
  notifiedContacts: string[];
  resolved: boolean;
  createdAt: bigint;
  resolvedAt?: bigint;
}

export type SessionId = string;

export interface LiveLocationSessionView {
  sessionId: SessionId;
  currentLocation: LatLng;
  authorisedViewers: string[];
  active: boolean;
  startedAt: bigint;
  updatedAt: bigint;
}

export type SafetyLevel = "safe" | "moderate" | "caution";

export function scoreToLevel(score: number): SafetyLevel {
  if (score >= 7) return "safe";
  if (score >= 4) return "moderate";
  return "caution";
}
