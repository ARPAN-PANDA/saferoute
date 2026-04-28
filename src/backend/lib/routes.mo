import Int   "mo:core/Int";
import List  "mo:core/List";
import Order "mo:core/Order";
import Time  "mo:core/Time";

import Types "../types/routes";

module {
  public type Route             = Types.Route;
  public type RouteHistoryEntry = Types.RouteHistoryEntry;
  public type LatLng            = Types.LatLng;
  public type SegmentSafety     = Types.SegmentSafety;

  /// Create a new route record and assign it an ID.
  public func newRoute(
    id               : Types.RouteId,
    userId           : Types.UserId,
    origin           : LatLng,
    destination      : LatLng,
    waypoints        : [LatLng],
    safetyScore      : Nat,
    distanceMetres   : Nat,
    estimatedSeconds : Nat,
    segments         : [SegmentSafety],
  ) : Route {
    {
      id;
      userId;
      origin;
      destination;
      waypoints;
      safetyScore;
      distanceMetres;
      estimatedSeconds;
      segments;
      createdAt = Time.now();
    }
  };

  /// Build a lightweight history entry from a route.
  public func toHistoryEntry(self : Route) : RouteHistoryEntry {
    {
      routeId     = self.id;
      origin      = self.origin;
      destination = self.destination;
      safetyScore = self.safetyScore;
      travelledAt = self.createdAt;
    }
  };

  /// Return all routes that belong to a given user.
  public func routesForUser(
    routes : List.List<Route>,
    userId : Types.UserId,
  ) : [Route] {
    routes.filter(func(r : Route) : Bool { r.userId == userId }).toArray()
  };

  /// Return the history entries for a given user, most-recent first.
  public func historyForUser(
    routes : List.List<Route>,
    userId : Types.UserId,
  ) : [RouteHistoryEntry] {
    let userRoutes = routes.filter(func(r : Route) : Bool { r.userId == userId });
    let arr = userRoutes.toArray();
    let entries = arr.map(func(r) { toHistoryEntry(r) });
    // sort newest first by travelledAt (Int comparison)
    entries.sort(func(a : RouteHistoryEntry, b : RouteHistoryEntry) : Order.Order {
      Int.compare(b.travelledAt, a.travelledAt)
    })
  };

  /// Look up a single route by ID.
  public func getById(routes : List.List<Route>, id : Types.RouteId) : ?Route {
    routes.find(func(r : Route) : Bool { r.id == id })
  };
};
