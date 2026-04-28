import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crosshair,
  Lightbulb,
  LogIn,
  Navigation,
  Shield,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { MapView } from "../components/MapView";
import { RouteCard } from "../components/RouteCard";
import { SafetyBadge } from "../components/SafetyBadge";
import { useAuth } from "../hooks/use-auth";
import { useRouteHistory, useSubmitRating } from "../hooks/use-backend";
import type { Route, SafetyTag } from "../types";

// ─── Mock route data ──────────────────────────────────────────────────────────

const MOCK_ROUTES: Route[] = [
  {
    id: "route-1",
    origin: { lat: 28.6139, lng: 77.209 },
    destination: { lat: 28.6304, lng: 77.2177 },
    waypoints: [],
    safetyScore: 8.7,
    distanceMetres: 2100,
    estimatedSeconds: 1560,
    segments: [
      {
        from: { lat: 28.6139, lng: 77.209 },
        to: { lat: 28.622, lng: 77.213 },
        streetName: "Connaught Place",
        lightingScore: 9,
        crowdScore: 8.5,
        safetyScore: 8.8,
      },
      {
        from: { lat: 28.622, lng: 77.213 },
        to: { lat: 28.6304, lng: 77.2177 },
        streetName: "Janpath Road",
        lightingScore: 8.5,
        crowdScore: 8,
        safetyScore: 8.6,
      },
    ],
    createdAt: BigInt(Date.now()),
  },
  {
    id: "route-2",
    origin: { lat: 28.6139, lng: 77.209 },
    destination: { lat: 28.6304, lng: 77.2177 },
    waypoints: [],
    safetyScore: 6.2,
    distanceMetres: 1750,
    estimatedSeconds: 1260,
    segments: [
      {
        from: { lat: 28.6139, lng: 77.209 },
        to: { lat: 28.622, lng: 77.21 },
        streetName: "Barakhamba Road",
        lightingScore: 6,
        crowdScore: 5.5,
        safetyScore: 6.0,
      },
      {
        from: { lat: 28.622, lng: 77.21 },
        to: { lat: 28.6304, lng: 77.2177 },
        streetName: "Sansad Marg",
        lightingScore: 6.5,
        crowdScore: 6,
        safetyScore: 6.4,
      },
    ],
    createdAt: BigInt(Date.now()),
  },
  {
    id: "route-3",
    origin: { lat: 28.6139, lng: 77.209 },
    destination: { lat: 28.6304, lng: 77.2177 },
    waypoints: [],
    safetyScore: 3.9,
    distanceMetres: 1500,
    estimatedSeconds: 1080,
    segments: [
      {
        from: { lat: 28.6139, lng: 77.209 },
        to: { lat: 28.622, lng: 77.207 },
        streetName: "Back Lane",
        lightingScore: 3,
        crowdScore: 2.5,
        safetyScore: 3.8,
      },
      {
        from: { lat: 28.622, lng: 77.207 },
        to: { lat: 28.6304, lng: 77.2177 },
        streetName: "Gali No. 4",
        lightingScore: 4,
        crowdScore: 3,
        safetyScore: 4.0,
      },
    ],
    createdAt: BigInt(Date.now()),
  },
];

const SAFETY_TAGS: { tag: SafetyTag; label: string }[] = [
  { tag: "well_lit", label: "Well Lit" },
  { tag: "busy_street", label: "Busy Street" },
  { tag: "police_nearby", label: "Police Nearby" },
  { tag: "cctv", label: "CCTV" },
  { tag: "dark_alley", label: "Dark Alley" },
  { tag: "isolated", label: "Isolated" },
  { tag: "unsafe_at_night", label: "Unsafe at Night" },
  { tag: "construction", label: "Construction" },
];

const STATS = [
  {
    icon: Lightbulb,
    label: "Well-lit routes",
    value: "142",
    color: "text-accent",
  },
  {
    icon: ShieldCheck,
    label: "Police patrols nearby",
    value: "23",
    color: "text-secondary",
  },
  {
    icon: Camera,
    label: "Community reports this week",
    value: "67",
    color: "text-primary",
  },
  {
    icon: UserCheck,
    label: "Verified members",
    value: "1,204",
    color: "text-secondary",
  },
];

const COMMUNITY_AREAS = [
  { street: "Connaught Place", avg: 8.6, count: 142 },
  { street: "Janpath Road", avg: 7.9, count: 89 },
  { street: "Barakhamba Road", avg: 5.8, count: 63 },
  { street: "Lodi Garden Path", avg: 7.2, count: 51 },
];

// ─── StatBar ──────────────────────────────────────────────────────────────────

function StatBar() {
  return (
    <section
      data-ocid="home.stats_section"
      aria-label="Safety statistics"
      className="bg-primary/5 border-y border-border"
    >
      <div className="container max-w-6xl mx-auto px-4 py-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(({ icon: Icon, label, value, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="flex items-center gap-3"
            >
              <div
                className={cn(
                  "p-2 rounded-lg bg-card shadow-subtle border border-border shrink-0",
                  color,
                )}
              >
                <Icon size={16} aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-display font-bold text-foreground leading-none">
                  {value}
                </p>
                <p className="text-xs text-muted-foreground leading-tight mt-0.5 truncate">
                  {label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── RatingPanel ──────────────────────────────────────────────────────────────

interface RatingPanelProps {
  streetName: string;
  isAuthenticated: boolean;
  onLogin: () => void;
}

function RatingPanel({
  streetName,
  isAuthenticated,
  onLogin,
}: RatingPanelProps) {
  const [stars, setStars] = useState(0);
  const [hoverStar, setHoverStar] = useState(0);
  const [selectedTags, setSelectedTags] = useState<SafetyTag[]>([]);
  const submitRating = useSubmitRating();

  const starLabels = [
    "",
    "Very Unsafe",
    "Unsafe",
    "Moderate",
    "Safe",
    "Very Safe",
  ];

  function toggleTag(tag: SafetyTag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function handleSubmit() {
    if (!isAuthenticated) {
      onLogin();
      return;
    }
    if (stars === 0) {
      toast.error("Please select a star rating before submitting.");
      return;
    }
    submitRating.mutate(
      {
        location: { lat: 28.6139, lng: 77.209 },
        streetName: streetName || "Current Area",
        stars,
        tags: selectedTags,
      },
      {
        onSuccess: () => {
          toast.success(
            "Safety rating submitted. Thank you for keeping the community safe!",
          );
          setStars(0);
          setSelectedTags([]);
        },
        onError: () =>
          toast.error("Failed to submit rating. Please try again."),
      },
    );
  }

  return (
    <Card data-ocid="home.rating_panel" className="border-border shadow-subtle">
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Star size={15} className="text-accent" aria-hidden />
          <h3 className="font-display font-semibold text-sm text-foreground">
            Rate this area's safety
          </h3>
        </div>

        {/* Star picker */}
        <fieldset
          className="flex items-center gap-1 border-none p-0 m-0"
          aria-label="Safety star rating"
        >
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              data-ocid={`home.rating_star.${s}`}
              aria-label={`${s} star${s > 1 ? "s" : ""}`}
              aria-pressed={stars >= s}
              onMouseEnter={() => setHoverStar(s)}
              onMouseLeave={() => setHoverStar(0)}
              onClick={() => setStars(s)}
              className="p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-smooth"
            >
              <Star
                size={24}
                aria-hidden
                className={cn(
                  "transition-smooth",
                  (hoverStar || stars) >= s
                    ? "fill-accent text-accent"
                    : "text-muted-foreground",
                )}
              />
            </button>
          ))}
          {stars > 0 && (
            <span className="ml-2 text-sm text-muted-foreground">
              {starLabels[stars]}
            </span>
          )}
        </fieldset>

        {/* Tags */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">
            What did you observe?
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SAFETY_TAGS.map(({ tag, label }) => {
              const checked = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  data-ocid={`home.tag.${tag}`}
                  aria-pressed={checked}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "text-xs px-2.5 py-1 rounded-full border transition-smooth",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    checked
                      ? "bg-primary/10 text-primary border-primary/40 font-medium"
                      : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <Button
          type="button"
          data-ocid="home.rating_submit_button"
          size="sm"
          onClick={handleSubmit}
          disabled={submitRating.isPending}
          className="self-start"
        >
          {submitRating.isPending
            ? "Submitting…"
            : isAuthenticated
              ? "Submit Rating"
              : "Sign in to Submit"}
        </Button>

        {submitRating.isSuccess && (
          <p
            data-ocid="home.rating.success_state"
            className="text-xs text-secondary flex items-center gap-1.5"
          >
            <CheckCircle2 size={13} aria-hidden />
            Rating submitted — thank you!
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ─── RecentRoutes ─────────────────────────────────────────────────────────────

function RecentRoutes() {
  const { data: history, isLoading } = useRouteHistory();

  if (isLoading) {
    return (
      <div
        data-ocid="home.recent_routes.loading_state"
        className="flex flex-col gap-2"
      >
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!history?.length) {
    return (
      <p
        data-ocid="home.recent_routes.empty_state"
        className="text-sm text-muted-foreground"
      >
        No recent routes yet. Search for a route to get started.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {history.slice(0, 3).map((entry, i) => (
        <li key={entry.routeId}>
          <div
            data-ocid={`home.recent_route.item.${i + 1}`}
            className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-muted/50 border border-border"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Navigation
                size={14}
                className="text-primary shrink-0"
                aria-hidden
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {entry.origin} → {entry.destination}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock size={10} aria-hidden />
                  {new Date(
                    Number(entry.timestamp) / 1_000_000,
                  ).toLocaleDateString()}
                </p>
              </div>
            </div>
            <SafetyBadge score={entry.safetyScore} size="sm" />
          </div>
        </li>
      ))}
    </ul>
  );
}

// ─── HowItWorks ───────────────────────────────────────────────────────────────

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Enter your destination",
    desc: "Type your origin and destination — or tap the GPS icon for instant detection.",
    color: "bg-primary/10 text-primary",
  },
  {
    step: "2",
    title: "Compare safe route options",
    desc: "We rank routes by real community safety scores — well-lit, busy streets first.",
    color: "bg-secondary/10 text-secondary",
  },
  {
    step: "3",
    title: "Share your journey",
    desc: "Add trusted contacts who'll be alerted if you need help en route.",
    color: "bg-accent/15 text-accent-foreground",
  },
];

// ─── HomePage ─────────────────────────────────────────────────────────────────

export function HomePage() {
  const { isAuthenticated, login } = useAuth();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<Route>(MOCK_ROUTES[0]);
  const [pledgeChecked, setPledgeChecked] = useState(false);

  const mapCenter = {
    lat: (selectedRoute.origin.lat + selectedRoute.destination.lat) / 2,
    lng: (selectedRoute.origin.lng + selectedRoute.destination.lng) / 2,
  };

  function handleGeolocate() {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOrigin(
          `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`,
        );
        setIsLocating(false);
        toast.success("Current location detected.");
      },
      () => {
        setIsLocating(false);
        toast.error(
          "Could not detect your location. Please enter it manually.",
        );
      },
    );
  }

  function handleSearch() {
    if (!origin.trim() || !destination.trim()) {
      toast.error("Please enter both an origin and destination.");
      return;
    }
    setSearched(true);
    setSelectedRoute(MOCK_ROUTES[0]);
    toast.success("3 safe route options found!");
  }

  return (
    <Layout>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section
        data-ocid="home.hero_section"
        className="relative bg-gradient-to-br from-primary/8 via-background to-secondary/6 border-b border-border overflow-hidden"
      >
        {/* Decorative blobs */}
        <div
          className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-primary/5 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-10 -left-10 w-64 h-64 rounded-full bg-secondary/6 blur-2xl pointer-events-none"
          aria-hidden
        />

        <div className="container max-w-6xl mx-auto px-4 py-12 md:py-16 relative z-10">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Left: brand + search */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-6"
            >
              <Badge
                variant="outline"
                className="self-start bg-secondary/10 text-secondary border-secondary/30 font-medium"
              >
                <Shield size={12} className="mr-1" aria-hidden />
                Community-Powered Safety
              </Badge>

              <div>
                <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight tracking-tight">
                  Your <span className="text-primary">Safety</span>,<br />
                  Our Priority
                </h1>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-md">
                  Find the safest walking, cycling, and transit routes for
                  women, children, and elderly — powered by real community
                  reports.
                </p>
              </div>

              {/* Search card */}
              <Card
                className="border-border shadow-elevated"
                data-ocid="home.search_panel"
              >
                <CardContent className="p-4 flex flex-col gap-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Plan a Safe Route
                  </p>

                  {/* Origin */}
                  <div className="flex flex-col gap-1">
                    <Label
                      htmlFor="origin-input"
                      className="text-xs text-muted-foreground"
                    >
                      From
                    </Label>
                    <div className="relative">
                      <Input
                        id="origin-input"
                        data-ocid="home.origin_input"
                        placeholder="Enter starting point…"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        className="pr-9"
                        aria-label="Starting location"
                      />
                      <button
                        type="button"
                        data-ocid="home.geolocate_button"
                        aria-label="Use my current location"
                        onClick={handleGeolocate}
                        disabled={isLocating}
                        className={cn(
                          "absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground",
                          "hover:text-primary transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        )}
                      >
                        <Crosshair
                          size={15}
                          aria-hidden
                          className={
                            isLocating ? "animate-pulse text-primary" : ""
                          }
                        />
                      </button>
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="flex flex-col gap-1">
                    <Label
                      htmlFor="destination-input"
                      className="text-xs text-muted-foreground"
                    >
                      To
                    </Label>
                    <Input
                      id="destination-input"
                      data-ocid="home.destination_input"
                      placeholder="Enter destination…"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      aria-label="Destination"
                    />
                  </div>

                  <Button
                    type="button"
                    data-ocid="home.find_route_button"
                    className="w-full gap-2 font-semibold"
                    onClick={handleSearch}
                  >
                    <Shield size={15} aria-hidden />
                    Find Safe Route
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Right: map preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="hidden md:flex flex-col gap-3"
            >
              <MapView
                center={mapCenter}
                zoom={14}
                className="h-72 w-full rounded-2xl shadow-elevated"
              />
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {[
                  { color: "bg-secondary", label: "Safe" },
                  { color: "bg-accent", label: "Moderate" },
                  { color: "bg-destructive", label: "Caution" },
                ].map(({ color, label }) => (
                  <span key={label} className="flex items-center gap-1.5">
                    <span
                      className={cn("w-3 h-3 rounded-full shrink-0", color)}
                      aria-hidden
                    />
                    {label}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ─────────────────────────────────────────────────────── */}
      <StatBar />

      {/* ── Auth banner ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!isAuthenticated && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            data-ocid="home.auth_banner"
            className="bg-primary/5 border-b border-primary/15 overflow-hidden"
          >
            <div className="container max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <Shield
                  size={16}
                  className="text-primary shrink-0 mt-0.5 sm:mt-0"
                  aria-hidden
                />
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Create a free account</span>{" "}
                  to save routes, add trusted contacts, and receive personalised
                  safety alerts.
                </p>
              </div>
              <Button
                type="button"
                data-ocid="home.auth_banner_login_button"
                variant="default"
                size="sm"
                onClick={login}
                className="shrink-0 gap-1.5 self-start sm:self-auto"
              >
                <LogIn size={13} aria-hidden />
                Sign in / Register
              </Button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div className="container max-w-6xl mx-auto px-4 py-8 flex flex-col gap-8">
        {/* Logged-in greeting */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="home.welcome_panel"
            className="bg-secondary/8 border border-secondary/20 rounded-xl p-4 flex items-start gap-3"
          >
            <CheckCircle2
              size={18}
              className="text-secondary shrink-0 mt-0.5"
              aria-hidden
            />
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm text-foreground">
                Welcome back! You're protected.
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your trusted contacts will be notified in an emergency. Stay
                safe!
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Route Results ──────────────────────────────────────────────── */}
        <AnimatePresence>
          {searched && (
            <motion.section
              key="routes"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.4 }}
              data-ocid="home.routes_section"
              className="flex flex-col gap-4"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg text-foreground">
                    Safe Route Options
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Sorted by safety score — safest first
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="text-secondary border-secondary/30 bg-secondary/8"
                >
                  3 routes found
                </Badge>
              </div>

              {/* Route cards */}
              <div
                data-ocid="home.routes_list"
                className="grid md:grid-cols-3 gap-3"
              >
                {MOCK_ROUTES.map((route, i) => (
                  <RouteCard
                    key={route.id}
                    route={route}
                    rank={i + 1}
                    selected={selectedRoute?.id === route.id}
                    onSelect={setSelectedRoute}
                  />
                ))}
              </div>

              {/* Full-width map */}
              <MapView
                routes={MOCK_ROUTES}
                center={mapCenter}
                zoom={14}
                className="h-80 w-full rounded-2xl shadow-elevated mt-1"
              />

              {/* Selected route segment detail */}
              <motion.div
                key={selectedRoute.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-muted/40 border border-border rounded-xl p-4"
                data-ocid="home.selected_route_detail"
              >
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Navigation
                      size={14}
                      className="text-primary"
                      aria-hidden
                    />
                    <span className="font-display font-semibold text-sm text-foreground">
                      Route Segments
                    </span>
                  </div>
                  <SafetyBadge score={selectedRoute.safetyScore} size="sm" />
                </div>
                <ul className="flex flex-col gap-2">
                  {selectedRoute.segments.map((seg, si) => (
                    <li
                      key={`${seg.streetName}-${si}`}
                      data-ocid={`home.segment.item.${si + 1}`}
                      className="flex items-center gap-3 text-sm"
                    >
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full shrink-0",
                          seg.safetyScore >= 7
                            ? "bg-secondary"
                            : seg.safetyScore >= 4
                              ? "bg-accent"
                              : "bg-destructive",
                        )}
                        aria-hidden
                      />
                      <span className="text-foreground font-medium min-w-0 flex-1 truncate">
                        {seg.streetName}
                      </span>
                      <ChevronRight
                        size={12}
                        className="text-muted-foreground shrink-0"
                        aria-hidden
                      />
                      <span className="text-xs text-muted-foreground shrink-0">
                        Safety {seg.safetyScore.toFixed(1)}/10
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  <Button
                    type="button"
                    data-ocid="home.navigate_button"
                    size="sm"
                    className="gap-1.5 font-semibold"
                  >
                    <Navigation size={13} aria-hidden />
                    Start Navigation
                  </Button>
                  {isAuthenticated && (
                    <Button
                      type="button"
                      data-ocid="home.save_route_button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                    >
                      Save Route
                    </Button>
                  )}
                </div>
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Two-column: community ratings + recent / how-it-works ──────── */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Community safety ratings */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-3"
            data-ocid="home.community_section"
          >
            <div className="flex items-center gap-2">
              <Star size={16} className="text-accent" aria-hidden />
              <h2 className="font-display font-bold text-base text-foreground">
                Community Safety Ratings
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {COMMUNITY_AREAS.map(({ street, avg, count }, i) => (
                <div
                  key={street}
                  data-ocid={`home.community_rating.item.${i + 1}`}
                  className="bg-card border border-border rounded-xl p-3 flex flex-col gap-1.5"
                >
                  <p className="text-xs font-medium text-foreground truncate">
                    {street}
                  </p>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <SafetyBadge score={avg} size="sm" />
                    <span className="text-xs text-muted-foreground">
                      {count} reports
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <RatingPanel
              streetName={destination || "Current Area"}
              isAuthenticated={isAuthenticated}
              onLogin={login}
            />
          </motion.div>

          {/* Recent routes (logged-in) or How It Works (logged-out) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-col gap-3"
            data-ocid="home.recent_section"
          >
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <Clock size={16} className="text-primary" aria-hidden />
              ) : (
                <ShieldCheck size={16} className="text-primary" aria-hidden />
              )}
              <h2 className="font-display font-bold text-base text-foreground">
                {isAuthenticated ? "Your Recent Routes" : "How SafeRoute Works"}
              </h2>
            </div>

            {isAuthenticated ? (
              <RecentRoutes />
            ) : (
              <div className="flex flex-col gap-3">
                {HOW_IT_WORKS.map(({ step, title, desc, color }, i) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.35 }}
                    data-ocid={`home.how_it_works.item.${i + 1}`}
                    className="flex items-start gap-3 bg-card border border-border rounded-xl p-3"
                  >
                    <span
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center text-xs font-display font-bold shrink-0",
                        color,
                      )}
                    >
                      {step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </motion.div>
                ))}

                <Button
                  type="button"
                  data-ocid="home.get_started_button"
                  variant="default"
                  className="w-full gap-2 mt-1 font-semibold"
                  onClick={login}
                >
                  <Shield size={15} aria-hidden />
                  Get Started — It's Free
                </Button>
              </div>
            )}
          </motion.div>
        </div>

        {/* ── Hero image ────────────────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl overflow-hidden shadow-elevated border border-border bg-muted/40"
          data-ocid="home.hero_image_section"
          aria-label="SafeRoute illustration"
        >
          <img
            src="/assets/generated/safe-route-hero.dim_1200x600.jpg"
            alt="Illustrated urban map showing safe, well-lit routes highlighted in green for women, children and elderly travellers"
            className="w-full h-auto object-cover max-h-72"
            loading="lazy"
          />
        </motion.section>

        {/* ── Safety pledge ─────────────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          data-ocid="home.pledge_section"
          className="bg-muted/40 border border-border rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-start"
        >
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 shrink-0">
            <ShieldCheck size={24} className="text-primary" aria-hidden />
          </div>
          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <div>
              <h2 className="font-display font-bold text-lg text-foreground">
                Our Safety Pledge
              </h2>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                SafeRoute is built for vulnerable travellers. We never share
                your location data with third parties. Community reports are
                anonymous. Your safety is our product — not your data.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="pledge-agree"
                data-ocid="home.pledge_checkbox"
                checked={pledgeChecked}
                onCheckedChange={(v) => setPledgeChecked(!!v)}
                className="mt-0.5 shrink-0"
              />
              <Label
                htmlFor="pledge-agree"
                className="text-xs text-muted-foreground cursor-pointer leading-relaxed"
              >
                I understand that SafeRoute uses community data to provide
                safety recommendations. Ratings are advisory — always trust your
                instincts.
              </Label>
            </div>
          </div>
          <div className="flex flex-col gap-2 text-xs text-muted-foreground shrink-0 self-start">
            {[
              "Anonymous reports",
              "No data selling",
              "Community verified",
              "HTTPS encrypted",
            ].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CheckCircle2
                  size={12}
                  className="text-secondary shrink-0"
                  aria-hidden
                />
                {item}
              </span>
            ))}
          </div>
        </motion.section>

        {/* ── Safety highlights grid ────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          data-ocid="home.highlights_section"
          aria-label="What makes a route safe"
        >
          <h2 className="font-display font-bold text-xl text-foreground mb-5 text-center">
            What makes a route <span className="text-secondary">safe?</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                icon: Lightbulb,
                label: "Street Lighting",
                value: "Real-time sensor data",
                color: "bg-accent/10 text-accent",
              },
              {
                icon: AlertTriangle,
                label: "Crowd Safety",
                value: "Community foot-traffic reports",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Shield,
                label: "Police Proximity",
                value: "Updated every 6 hours",
                color: "bg-secondary/10 text-secondary",
              },
              {
                icon: Star,
                label: "User Ratings",
                value: "1,200+ verified reviews",
                color: "bg-accent/10 text-accent",
              },
            ].map(({ icon: Icon, label, value, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-xl p-5 flex flex-col gap-2 shadow-subtle"
              >
                <div
                  className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center",
                    color,
                  )}
                >
                  <Icon size={18} aria-hidden />
                </div>
                <p className="font-display font-semibold text-sm text-foreground">
                  {label}
                </p>
                <p className="text-xs text-muted-foreground">{value}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </Layout>
  );
}
