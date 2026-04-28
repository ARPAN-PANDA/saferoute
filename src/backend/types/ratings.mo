import CommonTypes "common";

module {
  public type UserId    = CommonTypes.UserId;
  public type RatingId  = CommonTypes.RatingId;
  public type Timestamp = CommonTypes.Timestamp;
  public type LatLng    = CommonTypes.LatLng;

  // Community-contributed tags for a location
  public type SafetyTag = {
    #wellLit;
    #crowded;
    #policePresent;
    #cctv;
    #dark;
    #isolated;
    #incidentReported;
  };

  // A single community safety rating for a street / location
  public type SafetyRating = {
    id          : RatingId;
    location    : LatLng;
    streetName  : Text;
    stars       : Nat;   // 1–5
    tags        : [SafetyTag];
    reportedBy  : UserId;
    createdAt   : Timestamp;
  };

  // Aggregated safety score for a location bucket
  public type LocationAggregate = {
    location     : LatLng;
    avgStars     : Float;
    totalRatings : Nat;
    tagCounts    : [(SafetyTag, Nat)]; // each tag and how many times it appeared
  };
};
