import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  AgeRange,
  AlertId,
  EmergencyAlertView,
  IdentityGroup,
  LatLng,
  LiveLocationSessionView,
  LocationAggregate,
  RatingId,
  Route,
  RouteHistoryEntry,
  RouteId,
  RouteSegment,
  SafetyRating,
  SafetyTag,
  SavedLocation,
  SessionId,
  TravelMode,
  TrustedContact,
  UserProfile,
} from "../types";

function useBackendActor() {
  return useActor(createActor);
}

// ─── User / Profile ───────────────────────────────────────────────────────────

export function useMyProfile() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<UserProfile | null>({
    queryKey: ["profile"],
    queryFn: async () => {
      if (!actor) return null;
      const result = await (
        actor as unknown as { getMyProfile: () => Promise<UserProfile | null> }
      ).getMyProfile();
      return result ?? null;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterUser() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, string>({
    mutationFn: async (displayName: string) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as { registerUser: (n: string) => Promise<boolean> }
      ).registerUser(displayName);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useUpdateProfile() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  type UpdateArgs = {
    displayName: string;
    travelMode: TravelMode;
    ageRange: AgeRange;
    identityGroup: IdentityGroup;
  };
  return useMutation<boolean, Error, UpdateArgs>({
    mutationFn: async ({
      displayName,
      travelMode,
      ageRange,
      identityGroup,
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          updateProfile: (
            d: string,
            t: TravelMode,
            a: AgeRange,
            i: IdentityGroup,
          ) => Promise<boolean>;
        }
      ).updateProfile(displayName, travelMode, ageRange, identityGroup);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useUpsertSavedLocation() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, SavedLocation>({
    mutationFn: async (loc) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          upsertSavedLocation: (l: SavedLocation) => Promise<boolean>;
        }
      ).upsertSavedLocation(loc);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useRemoveSavedLocation() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, string>({
    mutationFn: async (name) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          removeSavedLocation: (n: string) => Promise<boolean>;
        }
      ).removeSavedLocation(name);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useAddTrustedContact() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, TrustedContact>({
    mutationFn: async (contact) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          addTrustedContact: (c: TrustedContact) => Promise<boolean>;
        }
      ).addTrustedContact(contact);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useRemoveTrustedContact() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, string>({
    mutationFn: async (contactName) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          removeTrustedContact: (n: string) => Promise<boolean>;
        }
      ).removeTrustedContact(contactName);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────

export function useMyRoutes() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Route[]>({
    queryKey: ["routes"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as { listMyRoutes: () => Promise<Route[]> }
      ).listMyRoutes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRoute(id: RouteId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Route | null>({
    queryKey: ["route", id],
    queryFn: async () => {
      if (!actor || !id) return null;
      const result = await (
        actor as unknown as { getRoute: (id: RouteId) => Promise<Route | null> }
      ).getRoute(id);
      return result ?? null;
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useRouteHistory() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<RouteHistoryEntry[]>({
    queryKey: ["routeHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as {
          getRouteHistory: () => Promise<RouteHistoryEntry[]>;
        }
      ).getRouteHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

type SaveRouteArgs = {
  origin: LatLng;
  destination: LatLng;
  waypoints: LatLng[];
  safetyScore: number;
  distanceMetres: number;
  estimatedSeconds: number;
  segments: RouteSegment[];
};

export function useSaveRoute() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<RouteId, Error, SaveRouteArgs>({
    mutationFn: async ({
      origin,
      destination,
      waypoints,
      safetyScore,
      distanceMetres,
      estimatedSeconds,
      segments,
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          saveRoute: (
            o: LatLng,
            d: LatLng,
            w: LatLng[],
            ss: number,
            dm: number,
            es: number,
            sg: RouteSegment[],
          ) => Promise<RouteId>;
        }
      ).saveRoute(
        origin,
        destination,
        waypoints,
        safetyScore,
        distanceMetres,
        estimatedSeconds,
        segments,
      );
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["routes", "routeHistory"] }),
  });
}

// ─── Ratings ──────────────────────────────────────────────────────────────────

export function useMyRatings() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<SafetyRating[]>({
    queryKey: ["myRatings"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as { getMyRatings: () => Promise<SafetyRating[]> }
      ).getMyRatings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLocationAggregate(location: LatLng | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<LocationAggregate | null>({
    queryKey: ["locationAggregate", location?.lat, location?.lng],
    queryFn: async () => {
      if (!actor || !location) return null;
      return (
        actor as unknown as {
          getLocationAggregate: (l: LatLng) => Promise<LocationAggregate>;
        }
      ).getLocationAggregate(location);
    },
    enabled: !!actor && !isFetching && !!location,
  });
}

export function useSearchRatingsByStreet(streetName: string) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<SafetyRating[]>({
    queryKey: ["streetRatings", streetName],
    queryFn: async () => {
      if (!actor || !streetName) return [];
      return (
        actor as unknown as {
          searchRatingsByStreet: (s: string) => Promise<SafetyRating[]>;
        }
      ).searchRatingsByStreet(streetName);
    },
    enabled: !!actor && !isFetching && streetName.length > 2,
  });
}

type SubmitRatingArgs = {
  location: LatLng;
  streetName: string;
  stars: number;
  tags: SafetyTag[];
};

export function useSubmitRating() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<RatingId, Error, SubmitRatingArgs>({
    mutationFn: async ({ location, streetName, stars, tags }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          submitRating: (
            l: LatLng,
            s: string,
            st: number,
            t: SafetyTag[],
          ) => Promise<RatingId>;
        }
      ).submitRating(location, streetName, stars, tags);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myRatings"] }),
  });
}

// ─── Emergency ────────────────────────────────────────────────────────────────

export function useMyAlerts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<EmergencyAlertView[]>({
    queryKey: ["myAlerts"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as { getMyAlerts: () => Promise<EmergencyAlertView[]> }
      ).getMyAlerts();
    },
    enabled: !!actor && !isFetching,
  });
}

type TriggerAlertArgs = { location: LatLng; notifiedContacts: string[] };

export function useTriggerEmergencyAlert() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<AlertId, Error, TriggerAlertArgs>({
    mutationFn: async ({ location, notifiedContacts }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          triggerEmergencyAlert: (l: LatLng, nc: string[]) => Promise<AlertId>;
        }
      ).triggerEmergencyAlert(location, notifiedContacts);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myAlerts"] }),
  });
}

export function useResolveEmergencyAlert() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, AlertId>({
    mutationFn: async (alertId) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          resolveEmergencyAlert: (id: AlertId) => Promise<boolean>;
        }
      ).resolveEmergencyAlert(alertId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myAlerts"] }),
  });
}

export function useStartLiveLocation() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<SessionId, Error, string[]>({
    mutationFn: async (authorisedViewers) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          startLiveLocationSession: (av: string[]) => Promise<SessionId>;
        }
      ).startLiveLocationSession(authorisedViewers);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["liveLocation"] }),
  });
}

type UpdateLiveLocationArgs = { sessionId: SessionId; location: LatLng };

export function useUpdateLiveLocation() {
  const { actor } = useBackendActor();
  return useMutation<boolean, Error, UpdateLiveLocationArgs>({
    mutationFn: async ({ sessionId, location }) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          updateLiveLocation: (sid: SessionId, l: LatLng) => Promise<boolean>;
        }
      ).updateLiveLocation(sessionId, location);
    },
  });
}

export function useEndLiveLocation() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation<boolean, Error, SessionId>({
    mutationFn: async (sessionId) => {
      if (!actor) throw new Error("Actor not ready");
      return (
        actor as unknown as {
          endLiveLocationSession: (sid: SessionId) => Promise<boolean>;
        }
      ).endLiveLocationSession(sessionId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["liveLocation"] }),
  });
}

export function useLiveLocation(sessionId: SessionId | null) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<LiveLocationSessionView | null>({
    queryKey: ["liveLocation", sessionId],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      const result = await (
        actor as unknown as {
          getLiveLocation: (
            sid: SessionId,
          ) => Promise<LiveLocationSessionView | null>;
        }
      ).getLiveLocation(sessionId);
      return result ?? null;
    },
    enabled: !!actor && !isFetching && !!sessionId,
    refetchInterval: 5000,
  });
}
