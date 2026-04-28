import CommonTypes "common";

module {
  public type UserId    = CommonTypes.UserId;
  public type RouteId   = CommonTypes.RouteId;
  public type Timestamp = CommonTypes.Timestamp;
  public type LatLng    = CommonTypes.LatLng;

  public type RiskLevel = {
    #low;
    #medium;
    #high;
  };

  // Safety metadata for a single segment between two waypoints
  public type SegmentSafety = {
    fromIndex     : Nat;      // index into waypoints array
    toIndex       : Nat;
    riskLevel     : RiskLevel;
    isLit         : Bool;     // street lighting present
    isCrowded     : Bool;
    hasPolice     : Bool;
  };

  // Full route record
  public type Route = {
    id               : RouteId;
    userId           : UserId;
    origin           : LatLng;
    destination      : LatLng;
    waypoints        : [LatLng];
    safetyScore      : Nat;   // 0–100
    distanceMetres   : Nat;
    estimatedSeconds : Nat;
    segments         : [SegmentSafety];
    createdAt        : Timestamp;
  };

  // Lightweight entry stored in a user's route history
  public type RouteHistoryEntry = {
    routeId   : RouteId;
    origin    : LatLng;
    destination : LatLng;
    safetyScore : Nat;
    travelledAt : Timestamp;
  };
};
