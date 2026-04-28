import List       "mo:core/List";

import RouteTypes "../types/routes";
import RouteLib   "../lib/routes";

mixin (
  routes      : List.List<RouteLib.Route>,
  nextRouteId : { var id : Nat }
) {
  // ── Route submission ────────────────────────────────────────────────

  /// Save a new route for the caller and return its assigned ID.
  public shared ({ caller }) func saveRoute(
    origin           : RouteTypes.LatLng,
    destination      : RouteTypes.LatLng,
    waypoints        : [RouteTypes.LatLng],
    safetyScore      : Nat,
    distanceMetres   : Nat,
    estimatedSeconds : Nat,
    segments         : [RouteTypes.SegmentSafety],
  ) : async RouteTypes.RouteId {
    let id = nextRouteId.id;
    nextRouteId.id += 1;
    let route = RouteLib.newRoute(
      id, caller, origin, destination, waypoints,
      safetyScore, distanceMetres, estimatedSeconds, segments,
    );
    routes.add(route);
    id
  };

  // ── Route retrieval ─────────────────────────────────────────────────

  /// Fetch a specific route by ID (only the owner may retrieve it).
  public shared query ({ caller }) func getRoute(id : RouteTypes.RouteId) : async ?RouteTypes.Route {
    switch (RouteLib.getById(routes, id)) {
      case (?r) if (r.userId == caller) ?r else null;
      case null null;
    }
  };

  /// List all routes saved by the caller.
  public shared query ({ caller }) func listMyRoutes() : async [RouteTypes.Route] {
    RouteLib.routesForUser(routes, caller)
  };

  /// Return the caller's route history (lightweight entries), newest first.
  public shared query ({ caller }) func getRouteHistory() : async [RouteTypes.RouteHistoryEntry] {
    RouteLib.historyForUser(routes, caller)
  };
};
