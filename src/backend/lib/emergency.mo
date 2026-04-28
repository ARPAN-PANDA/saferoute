import List  "mo:core/List";
import Time  "mo:core/Time";

import Types "../types/emergency";

module {
  public type EmergencyAlert          = Types.EmergencyAlert;
  public type EmergencyAlertView      = Types.EmergencyAlertView;
  public type LiveLocationSession     = Types.LiveLocationSession;
  public type LiveLocationSessionView = Types.LiveLocationSessionView;
  public type LatLng                  = Types.LatLng;

  /// Create a new active emergency alert.
  public func newAlert(
    id               : Types.AlertId,
    userId           : Types.UserId,
    location         : LatLng,
    notifiedContacts : [Types.UserId],
  ) : EmergencyAlert {
    {
      id;
      userId;
      triggerLocation  = location;
      triggeredAt      = Time.now();
      notifiedContacts;
      var status       = #active;
      resolvedAt       = null;
    }
  };

  /// Convert an internal alert to a shareable view.
  public func alertToView(self : EmergencyAlert) : EmergencyAlertView {
    {
      id               = self.id;
      userId           = self.userId;
      triggerLocation  = self.triggerLocation;
      triggeredAt      = self.triggeredAt;
      notifiedContacts = self.notifiedContacts;
      status           = self.status;
      resolvedAt       = self.resolvedAt;
    }
  };

  /// Resolve an active alert (idempotent).
  public func resolveAlert(self : EmergencyAlert) : () {
    self.status := #resolved;
  };

  /// Create a new live-location sharing session.
  public func newSession(
    id                : Types.SessionId,
    userId            : Types.UserId,
    authorisedViewers : [Types.UserId],
  ) : LiveLocationSession {
    {
      id;
      userId;
      startedAt         = Time.now();
      var lastLocation  = null;
      var lastUpdated   = Time.now();
      authorisedViewers;
      var isActive      = true;
    }
  };

  /// Update the last known position inside a live session.
  public func updateLocation(self : LiveLocationSession, location : LatLng) : () {
    self.lastLocation := ?location;
    self.lastUpdated  := Time.now();
  };

  /// End a live-location session.
  public func endSession(self : LiveLocationSession) : () {
    self.isActive := false;
  };

  /// Convert an internal session to a shareable view.
  public func sessionToView(self : LiveLocationSession) : LiveLocationSessionView {
    {
      id                = self.id;
      userId            = self.userId;
      startedAt         = self.startedAt;
      lastLocation      = self.lastLocation;
      lastUpdated       = self.lastUpdated;
      authorisedViewers = self.authorisedViewers;
      isActive          = self.isActive;
    }
  };

  /// Return all active alerts that involve a given viewer principal.
  public func alertsForUser(
    alerts : List.List<EmergencyAlert>,
    userId : Types.UserId,
  ) : [EmergencyAlertView] {
    let filtered = alerts.filter(func(a : EmergencyAlert) : Bool {
      a.userId == userId or a.notifiedContacts.find(func(c : Types.UserId) : Bool { c == userId }) != null
    });
    let arr = filtered.toArray();
    arr.map<EmergencyAlert, EmergencyAlertView>(func(a) { alertToView(a) })
  };
};
