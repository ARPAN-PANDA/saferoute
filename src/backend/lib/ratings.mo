import Float "mo:core/Float";
import List  "mo:core/List";
import Time  "mo:core/Time";

import Types "../types/ratings";

module {
  public type SafetyRating      = Types.SafetyRating;
  public type SafetyTag         = Types.SafetyTag;
  public type LocationAggregate = Types.LocationAggregate;
  public type LatLng            = Types.LatLng;

  // Truncate a float to Int (floor toward zero) after scaling by 1000.
  // Two coordinates are in the same ~111 m bucket when their buckets match.
  private func bucket(x : Float) : Int {
    (x * 1000.0).toInt()
  };

  /// Create a new community safety rating.
  public func newRating(
    id         : Types.RatingId,
    location   : LatLng,
    streetName : Text,
    stars      : Nat,
    tags       : [SafetyTag],
    reporter   : Types.UserId,
  ) : SafetyRating {
    assert (stars >= 1 and stars <= 5);
    {
      id;
      location;
      streetName;
      stars;
      tags;
      reportedBy = reporter;
      createdAt  = Time.now();
    }
  };

  /// Compute the aggregate safety score for all ratings near a location.
  /// Uses simple bucket matching (truncated to 3 decimal places ≈ 111 m).
  public func aggregate(
    ratings  : List.List<SafetyRating>,
    location : LatLng,
  ) : LocationAggregate {
    let bLat = bucket(location.lat);
    let bLng = bucket(location.lng);

    let nearby = ratings.filter(func(r : SafetyRating) : Bool {
      bucket(r.location.lat) == bLat and bucket(r.location.lng) == bLng
    });

    let total = nearby.size();
    if (total == 0) {
      return {
        location     = location;
        avgStars     = 0.0;
        totalRatings = 0;
        tagCounts    = [];
      };
    };

    // Sum stars
    let sumStars = nearby.foldLeft(0, func(acc : Nat, r : SafetyRating) : Nat { acc + r.stars });
    let avgStars = sumStars.toFloat() / total.toFloat();

    // Count each tag
    let allTags : [SafetyTag] = [
      #wellLit, #crowded, #policePresent, #cctv, #dark, #isolated, #incidentReported
    ];

    let tagCounts = allTags.map(func(tag) {
      let count = nearby.foldLeft(0, func(acc : Nat, r : SafetyRating) : Nat {
        let has = r.tags.find(func(t : SafetyTag) : Bool { t == tag });
        switch (has) { case (?_) acc + 1; case null acc };
      });
      (tag, count)
    });

    {
      location     = location;
      avgStars;
      totalRatings = total;
      tagCounts;
    }
  };

  /// Return all ratings for a given street name substring (case-insensitive prefix match).
  public func searchByStreet(
    ratings    : List.List<SafetyRating>,
    streetName : Text,
  ) : [SafetyRating] {
    let needle = streetName.toLower();
    ratings.filter(func(r : SafetyRating) : Bool {
      r.streetName.toLower().startsWith(#text needle)
    }).toArray()
  };

  /// Return all ratings submitted by a specific principal.
  public func byReporter(
    ratings  : List.List<SafetyRating>,
    reporter : Types.UserId,
  ) : [SafetyRating] {
    ratings.filter(func(r : SafetyRating) : Bool { r.reportedBy == reporter }).toArray()
  };
};
