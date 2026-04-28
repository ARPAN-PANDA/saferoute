import Map     "mo:core/Map";

import Types   "../types/users";
import UserLib "../lib/users";

mixin (
  profiles : Map.Map<Types.UserId, UserLib.UserProfile>
) {
  // ── Profile management ──────────────────────────────────────────────

  /// Register the caller as a new user. Returns false if already exists.
  public shared ({ caller }) func registerUser(displayName : Text) : async Bool {
    if (profiles.containsKey(caller)) return false;
    let profile = UserLib.newProfile(caller, displayName);
    profiles.add(caller, profile);
    true
  };

  /// Fetch the caller's own profile.
  public shared query ({ caller }) func getMyProfile() : async ?Types.UserProfileView {
    switch (profiles.get(caller)) {
      case (?p) ?p.toView();
      case null null;
    }
  };

  /// Fetch any user's public profile.
  public shared query func getUserProfile(userId : Types.UserId) : async ?Types.UserProfileView {
    switch (profiles.get(userId)) {
      case (?p) ?p.toView();
      case null null;
    }
  };

  /// Update caller's display name, travel mode, age range, identity group.
  public shared ({ caller }) func updateProfile(
    displayName   : Text,
    travelMode    : Types.TravelMode,
    ageRange      : ?Types.AgeRange,
    identityGroup : ?Types.IdentityGroup,
  ) : async Bool {
    switch (profiles.get(caller)) {
      case (?p) {
        p.updateProfile(displayName, travelMode, ageRange, identityGroup);
        true
      };
      case null false;
    }
  };

  // ── Saved locations ─────────────────────────────────────────────────

  /// Add or update a saved location for the caller.
  public shared ({ caller }) func upsertSavedLocation(loc : Types.SavedLocation) : async Bool {
    switch (profiles.get(caller)) {
      case (?p) { p.upsertSavedLocation(loc); true };
      case null false;
    }
  };

  /// Remove a saved location by name.
  public shared ({ caller }) func removeSavedLocation(name : Text) : async Bool {
    switch (profiles.get(caller)) {
      case (?p) { p.removeSavedLocation(name); true };
      case null false;
    }
  };

  // ── Trusted contacts ─────────────────────────────────────────────────

  /// Add a trusted contact to the caller's list.
  public shared ({ caller }) func addTrustedContact(contact : Types.TrustedContact) : async Bool {
    switch (profiles.get(caller)) {
      case (?p) { p.addTrustedContact(contact); true };
      case null false;
    }
  };

  /// Remove a trusted contact by name.
  public shared ({ caller }) func removeTrustedContact(contactName : Text) : async Bool {
    switch (profiles.get(caller)) {
      case (?p) { p.removeTrustedContact(contactName); true };
      case null false;
    }
  };
};
