import CommonTypes "common";

module {
  public type UserId    = CommonTypes.UserId;
  public type AlertId   = CommonTypes.AlertId;
  public type SessionId = CommonTypes.SessionId;
  public type Timestamp = CommonTypes.Timestamp;
  public type LatLng    = CommonTypes.LatLng;

  public type AlertStatus = {
    #active;
    #resolved;
  };

  // An emergency alert triggered by a user
  public type EmergencyAlert = {
    id               : AlertId;
    userId           : UserId;
    triggerLocation  : LatLng;
    triggeredAt      : Timestamp;
    notifiedContacts : [UserId];
    var status       : AlertStatus;
    resolvedAt       : ?Timestamp;
  };

  // Immutable view of an emergency alert
  public type EmergencyAlertView = {
    id               : AlertId;
    userId           : UserId;
    triggerLocation  : LatLng;
    triggeredAt      : Timestamp;
    notifiedContacts : [UserId];
    status           : AlertStatus;
    resolvedAt       : ?Timestamp;
  };

  // A live-location sharing session
  public type LiveLocationSession = {
    id             : SessionId;
    userId         : UserId;
    startedAt      : Timestamp;
    var lastLocation : ?LatLng;
    var lastUpdated  : Timestamp;
    authorisedViewers : [UserId]; // contacts who can view
    var isActive   : Bool;
  };

  // Immutable view of a live-location session
  public type LiveLocationSessionView = {
    id                : SessionId;
    userId            : UserId;
    startedAt         : Timestamp;
    lastLocation      : ?LatLng;
    lastUpdated       : Timestamp;
    authorisedViewers : [UserId];
    isActive          : Bool;
  };
};
