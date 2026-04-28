import List         "mo:core/List";

import RatingTypes  "../types/ratings";
import RatingLib    "../lib/ratings";

mixin (
  ratings      : List.List<RatingLib.SafetyRating>,
  nextRatingId : { var id : Nat }
) {
  // ── Submitting ratings ───────────────────────────────────────────────

  /// Submit a new community safety rating. Returns the new rating's ID.
  public shared ({ caller }) func submitRating(
    location   : RatingTypes.LatLng,
    streetName : Text,
    stars      : Nat,
    tags       : [RatingTypes.SafetyTag],
  ) : async RatingTypes.RatingId {
    let id = nextRatingId.id;
    nextRatingId.id += 1;
    let rating = RatingLib.newRating(id, location, streetName, stars, tags, caller);
    ratings.add(rating);
    id
  };

  // ── Querying ratings ─────────────────────────────────────────────────

  /// Get the aggregate safety score for a map location.
  public shared query func getLocationAggregate(
    location : RatingTypes.LatLng
  ) : async RatingTypes.LocationAggregate {
    RatingLib.aggregate(ratings, location)
  };

  /// Search ratings by street name substring.
  public shared query func searchRatingsByStreet(streetName : Text) : async [RatingTypes.SafetyRating] {
    RatingLib.searchByStreet(ratings, streetName)
  };

  /// Return all ratings submitted by the caller.
  public shared query ({ caller }) func getMyRatings() : async [RatingTypes.SafetyRating] {
    RatingLib.byReporter(ratings, caller)
  };
};
