import CommonTypes "common";

module {
  public type UserId    = CommonTypes.UserId;
  public type Timestamp = CommonTypes.Timestamp;
  public type LatLng    = CommonTypes.LatLng;

  // Optional identity / vulnerability group for personalised safety
  public type AgeRange = {
    #child;      // < 13
    #teen;       // 13–17
    #adult;      // 18–59
    #senior;     // 60+
  };

  public type IdentityGroup = {
    #woman;
    #child;
    #elderly;
    #other;
  };

  public type TravelMode = {
    #walking;
    #cycling;
    #transit;
  };

  // Saved place (home / work / frequent)
  public type SavedLocation = {
    name   : Text;
    lat    : Float;
    lng    : Float;
  };

  // Permission level a trusted contact may have
  public type ContactPermission = {
    #viewLiveLocation;
    #receiveEmergencyAlert;
    #both;
  };

  // Trusted contact record stored inside a user profile
  public type TrustedContact = {
    contactName       : Text;
    contactPrincipal  : ?UserId;   // null if they only have a shareable link
    shareableLink     : ?Text;
    permission        : ContactPermission;
  };

  // Full user profile (internal — contains mutable fields)
  public type UserProfile = {
    id             : UserId;
    var displayName   : Text;
    var ageRange      : ?AgeRange;
    var identityGroup : ?IdentityGroup;
    var travelMode    : TravelMode;
    var savedLocations : [SavedLocation];
    var trustedContacts : [TrustedContact];
    createdAt      : Timestamp;
  };

  // Immutable view returned to callers
  public type UserProfileView = {
    id              : UserId;
    displayName     : Text;
    ageRange        : ?AgeRange;
    identityGroup   : ?IdentityGroup;
    travelMode      : TravelMode;
    savedLocations  : [SavedLocation];
    trustedContacts : [TrustedContact];
    createdAt       : Timestamp;
  };
};
