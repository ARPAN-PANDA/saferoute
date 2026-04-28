import Time  "mo:core/Time";

import Types "../types/users";

module {
  public type UserProfile     = Types.UserProfile;
  public type UserProfileView = Types.UserProfileView;
  public type TrustedContact  = Types.TrustedContact;
  public type SavedLocation   = Types.SavedLocation;
  public type TravelMode      = Types.TravelMode;
  public type AgeRange        = Types.AgeRange;
  public type IdentityGroup   = Types.IdentityGroup;

  /// Create a brand-new user profile record.
  public func newProfile(
    id          : Types.UserId,
    displayName : Text,
  ) : UserProfile {
    {
      id;
      var displayName   = displayName;
      var ageRange      = null;
      var identityGroup = null;
      var travelMode    = #walking;
      var savedLocations  = [];
      var trustedContacts = [];
      createdAt = Time.now();
    }
  };

  /// Convert an internal mutable profile to a shareable view.
  public func toView(self : UserProfile) : UserProfileView {
    {
      id              = self.id;
      displayName     = self.displayName;
      ageRange        = self.ageRange;
      identityGroup   = self.identityGroup;
      travelMode      = self.travelMode;
      savedLocations  = self.savedLocations;
      trustedContacts = self.trustedContacts;
      createdAt       = self.createdAt;
    }
  };

  /// Update the display name, travel mode, age range, and identity group fields.
  public func updateProfile(
    self          : UserProfile,
    displayName   : Text,
    travelMode    : TravelMode,
    ageRange      : ?AgeRange,
    identityGroup : ?IdentityGroup,
  ) : () {
    self.displayName   := displayName;
    self.travelMode    := travelMode;
    self.ageRange      := ageRange;
    self.identityGroup := identityGroup;
  };

  /// Add or replace a saved location (matched by name).
  public func upsertSavedLocation(self : UserProfile, loc : SavedLocation) : () {
    let filtered = self.savedLocations.filter(func(l : SavedLocation) : Bool { l.name != loc.name });
    self.savedLocations := filtered.concat([loc]);
  };

  /// Remove a saved location by name.
  public func removeSavedLocation(self : UserProfile, name : Text) : () {
    self.savedLocations := self.savedLocations.filter(func(l : SavedLocation) : Bool { l.name != name });
  };

  /// Add a trusted contact to the user's list.
  public func addTrustedContact(self : UserProfile, contact : TrustedContact) : () {
    self.trustedContacts := self.trustedContacts.concat([contact]);
  };

  /// Remove a trusted contact by name.
  public func removeTrustedContact(self : UserProfile, contactName : Text) : () {
    self.trustedContacts := self.trustedContacts.filter(func(c : TrustedContact) : Bool { c.contactName != contactName });
  };
};
