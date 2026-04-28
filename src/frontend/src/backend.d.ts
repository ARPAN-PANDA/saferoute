import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TrustedContact {
    permission: ContactPermission;
    contactName: string;
    contactPrincipal?: UserId;
    shareableLink?: string;
}
export type Timestamp = bigint;
export interface EmergencyAlertView {
    id: AlertId;
    status: AlertStatus;
    userId: UserId;
    notifiedContacts: Array<UserId>;
    triggeredAt: Timestamp;
    triggerLocation: LatLng;
    resolvedAt?: Timestamp;
}
export type AlertId = bigint;
export interface SegmentSafety {
    hasPolice: boolean;
    fromIndex: bigint;
    toIndex: bigint;
    isLit: boolean;
    riskLevel: RiskLevel;
    isCrowded: boolean;
}
export type RouteId = bigint;
export type SessionId = string;
export interface LiveLocationSessionView {
    id: SessionId;
    startedAt: Timestamp;
    userId: UserId;
    lastLocation?: LatLng;
    lastUpdated: Timestamp;
    isActive: boolean;
    authorisedViewers: Array<UserId>;
}
export interface SafetyRating {
    id: RatingId;
    streetName: string;
    createdAt: Timestamp;
    tags: Array<SafetyTag>;
    stars: bigint;
    reportedBy: UserId;
    location: LatLng;
}
export interface RouteHistoryEntry {
    destination: LatLng;
    origin: LatLng;
    travelledAt: Timestamp;
    routeId: RouteId;
    safetyScore: bigint;
}
export type UserId = Principal;
export interface SavedLocation {
    lat: number;
    lng: number;
    name: string;
}
export interface LatLng {
    lat: number;
    lng: number;
}
export interface UserProfileView {
    id: UserId;
    displayName: string;
    identityGroup?: IdentityGroup;
    ageRange?: AgeRange;
    createdAt: Timestamp;
    trustedContacts: Array<TrustedContact>;
    savedLocations: Array<SavedLocation>;
    travelMode: TravelMode;
}
export type RatingId = bigint;
export interface LocationAggregate {
    totalRatings: bigint;
    avgStars: number;
    location: LatLng;
    tagCounts: Array<[SafetyTag, bigint]>;
}
export interface Route {
    id: RouteId;
    estimatedSeconds: bigint;
    destination: LatLng;
    userId: UserId;
    createdAt: Timestamp;
    origin: LatLng;
    segments: Array<SegmentSafety>;
    waypoints: Array<LatLng>;
    safetyScore: bigint;
    distanceMetres: bigint;
}
export enum AgeRange {
    adult = "adult",
    child = "child",
    teen = "teen",
    senior = "senior"
}
export enum AlertStatus {
    resolved = "resolved",
    active = "active"
}
export enum ContactPermission {
    viewLiveLocation = "viewLiveLocation",
    both = "both",
    receiveEmergencyAlert = "receiveEmergencyAlert"
}
export enum IdentityGroup {
    other = "other",
    child = "child",
    elderly = "elderly",
    woman = "woman"
}
export enum RiskLevel {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum SafetyTag {
    incidentReported = "incidentReported",
    wellLit = "wellLit",
    cctv = "cctv",
    dark = "dark",
    policePresent = "policePresent",
    crowded = "crowded",
    isolated = "isolated"
}
export enum TravelMode {
    transit = "transit",
    walking = "walking",
    cycling = "cycling"
}
export interface backendInterface {
    addTrustedContact(contact: TrustedContact): Promise<boolean>;
    endLiveLocationSession(sessionId: SessionId): Promise<boolean>;
    getLiveLocation(sessionId: SessionId): Promise<LiveLocationSessionView | null>;
    getLocationAggregate(location: LatLng): Promise<LocationAggregate>;
    getMyAlerts(): Promise<Array<EmergencyAlertView>>;
    getMyProfile(): Promise<UserProfileView | null>;
    getMyRatings(): Promise<Array<SafetyRating>>;
    getRoute(id: RouteId): Promise<Route | null>;
    getRouteHistory(): Promise<Array<RouteHistoryEntry>>;
    getUserProfile(userId: UserId): Promise<UserProfileView | null>;
    listMyRoutes(): Promise<Array<Route>>;
    registerUser(displayName: string): Promise<boolean>;
    removeSavedLocation(name: string): Promise<boolean>;
    removeTrustedContact(contactName: string): Promise<boolean>;
    resolveEmergencyAlert(alertId: AlertId): Promise<boolean>;
    saveRoute(origin: LatLng, destination: LatLng, waypoints: Array<LatLng>, safetyScore: bigint, distanceMetres: bigint, estimatedSeconds: bigint, segments: Array<SegmentSafety>): Promise<RouteId>;
    searchRatingsByStreet(streetName: string): Promise<Array<SafetyRating>>;
    startLiveLocationSession(authorisedViewers: Array<UserId>): Promise<SessionId>;
    submitRating(location: LatLng, streetName: string, stars: bigint, tags: Array<SafetyTag>): Promise<RatingId>;
    triggerEmergencyAlert(location: LatLng, notifiedContacts: Array<UserId>): Promise<AlertId>;
    updateLiveLocation(sessionId: SessionId, location: LatLng): Promise<boolean>;
    updateProfile(displayName: string, travelMode: TravelMode, ageRange: AgeRange | null, identityGroup: IdentityGroup | null): Promise<boolean>;
    upsertSavedLocation(loc: SavedLocation): Promise<boolean>;
}
