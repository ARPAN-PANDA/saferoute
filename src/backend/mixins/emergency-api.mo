import List          "mo:core/List";
import Map           "mo:core/Map";
import Time          "mo:core/Time";

import EmergTypes    "../types/emergency";
import EmergLib      "../lib/emergency";

mixin (
  alerts          : List.List<EmergLib.EmergencyAlert>,
  sessions        : Map.Map<EmergTypes.SessionId, EmergLib.LiveLocationSession>,
  nextAlertId     : { var id : Nat }
) {
  // ── Emergency alerts ─────────────────────────────────────────────────

  /// Trigger an emergency alert at the given location.
  public shared ({ caller }) func triggerEmergencyAlert(
    location         : EmergTypes.LatLng,
    notifiedContacts : [EmergTypes.UserId],
  ) : async EmergTypes.AlertId {
    let id = nextAlertId.id;
    nextAlertId.id += 1;
    let alert = EmergLib.newAlert(id, caller, location, notifiedContacts);
    alerts.add(alert);
    id
  };

  /// Resolve the caller's active emergency alert.
  public shared ({ caller }) func resolveEmergencyAlert(alertId : EmergTypes.AlertId) : async Bool {
    switch (alerts.find(func(a : EmergLib.EmergencyAlert) : Bool { a.id == alertId and a.userId == caller })) {
      case (?a) { a.resolveAlert(); true };
      case null false;
    }
  };

  /// Fetch all alerts involving the caller (as victim or notified contact).
  public shared query ({ caller }) func getMyAlerts() : async [EmergTypes.EmergencyAlertView] {
    EmergLib.alertsForUser(alerts, caller)
  };

  // ── Live location sharing ─────────────────────────────────────────────

  /// Start a live-location sharing session. Returns a shareable session token.
  public shared ({ caller }) func startLiveLocationSession(
    authorisedViewers : [EmergTypes.UserId]
  ) : async EmergTypes.SessionId {
    let sessionId = caller.toText() # "_" # Time.now().toText();
    let session   = EmergLib.newSession(sessionId, caller, authorisedViewers);
    sessions.add(sessionId, session);
    sessionId
  };

  /// Update the caller's current position within an active session.
  public shared ({ caller }) func updateLiveLocation(
    sessionId : EmergTypes.SessionId,
    location  : EmergTypes.LatLng,
  ) : async Bool {
    switch (sessions.get(sessionId)) {
      case (?s) {
        if (s.userId != caller) return false;
        if (not s.isActive) return false;
        s.updateLocation(location);
        true
      };
      case null false;
    }
  };

  /// End the caller's live-location session.
  public shared ({ caller }) func endLiveLocationSession(sessionId : EmergTypes.SessionId) : async Bool {
    switch (sessions.get(sessionId)) {
      case (?s) {
        if (s.userId != caller) return false;
        s.endSession();
        true
      };
      case null false;
    }
  };

  /// Read the latest position for a session (authorised viewers only).
  public shared query ({ caller }) func getLiveLocation(
    sessionId : EmergTypes.SessionId
  ) : async ?EmergTypes.LiveLocationSessionView {
    switch (sessions.get(sessionId)) {
      case (?s) {
        let isOwner   = s.userId == caller;
        let isViewer  = s.authorisedViewers.find(func(v : EmergTypes.UserId) : Bool { v == caller }) != null;
        if (not isOwner and not isViewer) return null;
        ?s.sessionToView()
      };
      case null null;
    }
  };
};
