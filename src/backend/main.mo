import List "mo:core/List";
import Map  "mo:core/Map";

import UserTypes    "types/users";
import RouteTypes   "types/routes";
import RatingTypes  "types/ratings";
import EmergTypes   "types/emergency";

import UserLib      "lib/users";
import RouteLib     "lib/routes";
import RatingLib    "lib/ratings";
import EmergLib     "lib/emergency";

import UsersMixin      "mixins/users-api";
import RoutesMixin     "mixins/routes-api";
import RatingsMixin    "mixins/ratings-api";
import EmergencyMixin  "mixins/emergency-api";

actor {
  // ── User state ───────────────────────────────────────────────────────
  let profiles = Map.empty<UserTypes.UserId, UserLib.UserProfile>();

  // ── Route state ──────────────────────────────────────────────────────
  let routes      = List.empty<RouteLib.Route>();
  let nextRouteId = { var id : Nat = 0 };

  // ── Rating state ─────────────────────────────────────────────────────
  let ratings      = List.empty<RatingLib.SafetyRating>();
  let nextRatingId = { var id : Nat = 0 };

  // ── Emergency state ──────────────────────────────────────────────────
  let alerts      = List.empty<EmergLib.EmergencyAlert>();
  let sessions    = Map.empty<EmergTypes.SessionId, EmergLib.LiveLocationSession>();
  let nextAlertId = { var id : Nat = 0 };

  // ── Mixin composition ────────────────────────────────────────────────
  include UsersMixin(profiles);
  include RoutesMixin(routes, nextRouteId);
  include RatingsMixin(ratings, nextRatingId);
  include EmergencyMixin(alerts, sessions, nextAlertId);
};
