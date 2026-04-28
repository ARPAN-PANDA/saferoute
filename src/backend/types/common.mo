module {
  // Core identifiers
  public type UserId = Principal;
  public type Timestamp = Int; // nanoseconds from Time.now()
  public type RouteId = Nat;
  public type RatingId = Nat;
  public type AlertId = Nat;
  public type SessionId = Text; // shareable token

  // Geo coordinate pair
  public type LatLng = {
    lat : Float;
    lng : Float;
  };
};
