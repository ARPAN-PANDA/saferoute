import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Lightbulb,
  Link2,
  Loader2,
  LogIn,
  MapPin,
  Phone,
  PhoneCall,
  Radio,
  Shield,
  ShieldCheck,
  StopCircle,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { useAuth } from "../hooks/use-auth";
import {
  useEndLiveLocation,
  useMyAlerts,
  useMyProfile,
  useResolveEmergencyAlert,
  useStartLiveLocation,
  useTriggerEmergencyAlert,
  useUpdateLiveLocation,
} from "../hooks/use-backend";
import type { EmergencyAlertView, LatLng, SessionId } from "../types";

// ─── Emergency Contacts ───────────────────────────────────────────────────────

const EMERGENCY_NUMBERS = [
  { label: "Police", number: "100", icon: Shield, color: "text-primary" },
  {
    label: "Ambulance",
    number: "108",
    icon: PhoneCall,
    color: "text-secondary",
  },
  {
    label: "Women Helpline",
    number: "1091",
    icon: Users,
    color: "text-accent-foreground",
  },
  {
    label: "Child Helpline",
    number: "1098",
    icon: AlertCircle,
    color: "text-destructive",
  },
] as const;

// ─── Safety Tips ──────────────────────────────────────────────────────────────

const SAFETY_TIPS = [
  {
    icon: Lightbulb,
    title: "Stay in well-lit areas",
    body: "When walking at night, choose streets with good lighting and active foot traffic. Avoid shortcuts through dark alleys or isolated paths.",
  },
  {
    icon: Users,
    title: "Share your route with trusted contacts",
    body: "Before leaving, tell a trusted contact your destination and expected arrival time. Use the live location feature on this app for real-time sharing.",
  },
  {
    icon: Shield,
    title: "Trust your instincts",
    body: "If a situation feels unsafe, leave immediately. Your instincts are a powerful safety tool — never dismiss them to avoid seeming rude.",
  },
  {
    icon: Phone,
    title: "Keep emergency numbers saved",
    body: "Save Police (100), Ambulance (108), Women Helpline (1091), and Child Helpline (1098) in your phone for quick access in any emergency.",
  },
  {
    icon: MapPin,
    title: "Be aware of your surroundings",
    body: "Stay alert and avoid distractions while walking in unfamiliar areas. Travel with a companion when possible.",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCoords(loc: LatLng): string {
  return `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`;
}

function getBrowserLocation(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}

// ─── Active Alert Banner ──────────────────────────────────────────────────────

function ActiveAlertBanner({
  alert,
  onResolve,
  resolving,
}: {
  alert: EmergencyAlertView;
  onResolve: (id: string) => void;
  resolving: boolean;
}) {
  return (
    <div
      data-ocid="emergency.active_alert.card"
      className="rounded-2xl border-2 border-destructive/60 bg-destructive/10 p-5 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive" />
          </span>
          <span className="font-display font-bold text-destructive text-lg">
            Alert Active
          </span>
        </div>
        <Badge variant="destructive" className="text-xs shrink-0">
          LIVE
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs uppercase tracking-wide">
            Sent at
          </span>
          <span className="text-foreground font-medium">
            {formatTimestamp(alert.createdAt)}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs uppercase tracking-wide">
            Contacts notified
          </span>
          <span className="text-foreground font-medium">
            {alert.notifiedContacts.length > 0
              ? `${alert.notifiedContacts.length} contact${alert.notifiedContacts.length !== 1 ? "s" : ""}`
              : "No contacts on file"}
          </span>
        </div>
        <div className="col-span-2 flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs uppercase tracking-wide">
            Location at trigger
          </span>
          <span className="text-foreground font-medium font-mono text-xs">
            {formatCoords(alert.location)}
          </span>
        </div>
      </div>

      <Button
        data-ocid="emergency.resolve_button"
        size="lg"
        variant="outline"
        className="w-full border-secondary/60 text-secondary hover:bg-secondary/10 font-display font-semibold gap-2"
        onClick={() => onResolve(alert.id)}
        disabled={resolving}
      >
        {resolving ? (
          <Loader2 size={18} className="animate-spin" aria-hidden />
        ) : (
          <ShieldCheck size={18} aria-hidden />
        )}
        {resolving ? "Resolving…" : "Mark Safe / Resolve Alert"}
      </Button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function EmergencyPage() {
  const { isAuthenticated, isInitializing, login, isLoggingIn } = useAuth();
  const { data: profile } = useMyProfile();
  const { data: alerts = [], isLoading: alertsLoading } = useMyAlerts();

  const triggerAlert = useTriggerEmergencyAlert();
  const resolveAlert = useResolveEmergencyAlert();
  const startSession = useStartLiveLocation();
  const updateLocation = useUpdateLiveLocation();
  const endSession = useEndLiveLocation();

  const [triggering, setTriggering] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<SessionId | null>(
    null,
  );
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [locationTracking, setLocationTracking] = useState(false);
  const locationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  const activeAlert =
    (alerts as EmergencyAlertView[]).find((a) => !a.resolved) ?? null;
  const pastAlerts = (alerts as EmergencyAlertView[]).filter((a) => a.resolved);
  const trustedContacts = profile?.trustedContacts ?? [];

  // ─── Cleanup on unmount
  useEffect(() => {
    return () => {
      if (locationIntervalRef.current)
        clearInterval(locationIntervalRef.current);
    };
  }, []);

  // ─── Trigger alert
  const handleTriggerAlert = useCallback(async () => {
    setTriggering(true);
    setConfirmOpen(false);
    try {
      const loc = await getBrowserLocation().catch(() => ({
        lat: 0,
        lng: 0,
      }));
      const contactNames = trustedContacts.map((c) => c.name);
      await triggerAlert.mutateAsync({
        location: loc,
        notifiedContacts: contactNames,
      });
      toast.success("Emergency alert sent to your trusted contacts.");
    } catch {
      toast.error(
        "Could not send alert. Please call emergency services directly.",
      );
    } finally {
      setTriggering(false);
    }
  }, [triggerAlert, trustedContacts]);

  // ─── Resolve alert
  const handleResolve = useCallback(
    async (alertId: string) => {
      try {
        await resolveAlert.mutateAsync(alertId);
        toast.success("Alert resolved. Stay safe!");
      } catch {
        toast.error("Could not resolve alert. Please try again.");
      }
    },
    [resolveAlert],
  );

  // ─── Live location
  const handleStartSharing = useCallback(async () => {
    try {
      const loc = await getBrowserLocation();
      const viewers = trustedContacts.map((c) => c.name);
      const sessionId = await startSession.mutateAsync(viewers);
      setActiveSessionId(sessionId);
      const url = `${window.location.origin}/share/${sessionId}`;
      setShareUrl(url);
      setLocationTracking(true);

      locationIntervalRef.current = setInterval(async () => {
        try {
          const newLoc = await getBrowserLocation();
          await updateLocation.mutateAsync({ sessionId, location: newLoc });
        } catch {
          // silent — retry next interval
        }
      }, 15_000);

      await updateLocation.mutateAsync({ sessionId, location: loc });
      toast.success("Live location sharing started.");
    } catch {
      toast.error(
        "Could not start location sharing. Please allow location access.",
      );
    }
  }, [startSession, updateLocation, trustedContacts]);

  const handleStopSharing = useCallback(async () => {
    if (!activeSessionId) return;
    if (locationIntervalRef.current) {
      clearInterval(locationIntervalRef.current);
      locationIntervalRef.current = null;
    }
    setLocationTracking(false);
    try {
      await endSession.mutateAsync(activeSessionId);
      toast.success("Live location sharing stopped.");
    } catch {
      toast.error("Could not stop session. Please try again.");
    } finally {
      setActiveSessionId(null);
      setShareUrl(null);
    }
  }, [activeSessionId, endSession]);

  const handleCopyLink = useCallback(() => {
    if (!shareUrl) return;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => toast.success("Link copied to clipboard!"))
      .catch(() =>
        toast.error("Could not copy. Please copy the URL manually."),
      );
  }, [shareUrl]);

  // ─── Loading skeleton
  if (isInitializing) {
    return (
      <Layout hideEmergencyButton>
        <div className="container max-w-2xl mx-auto px-4 py-10 flex flex-col gap-6">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </Layout>
    );
  }

  // ─── Auth guard
  if (!isAuthenticated) {
    return (
      <Layout hideEmergencyButton>
        <div className="container max-w-2xl mx-auto px-4 py-16 flex flex-col items-center text-center gap-6">
          <div
            data-ocid="emergency.auth_prompt.card"
            className="flex flex-col items-center gap-5 bg-card border border-border rounded-2xl p-10 shadow-subtle w-full max-w-md"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield size={32} className="text-primary" aria-hidden />
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="font-display font-bold text-2xl text-foreground">
                Sign in for Emergency Features
              </h1>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
                Emergency alerts and live location sharing require an account so
                your trusted contacts can be notified quickly and securely.
              </p>
            </div>
            <Button
              data-ocid="emergency.auth_login_button"
              size="lg"
              onClick={login}
              disabled={isLoggingIn}
              className="w-full gap-2 font-display font-semibold"
            >
              {isLoggingIn ? (
                <Loader2 size={18} className="animate-spin" aria-hidden />
              ) : (
                <LogIn size={18} aria-hidden />
              )}
              {isLoggingIn ? "Signing in…" : "Sign in with Internet Identity"}
            </Button>
          </div>

          <div className="w-full max-w-md">
            <p className="text-sm text-muted-foreground mb-3">
              Emergency numbers are always available:
            </p>
            <div className="grid grid-cols-2 gap-3">
              {EMERGENCY_NUMBERS.map(
                ({ label, number, icon: Icon, color }, idx) => (
                  <a
                    key={number}
                    href={`tel:${number}`}
                    data-ocid={`emergency.quick_call.item.${idx + 1}`}
                    className="flex items-center gap-2.5 bg-card border border-border rounded-xl px-4 py-3 hover:bg-muted transition-smooth group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon
                      size={16}
                      className={cn(color, "shrink-0")}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <div className="text-xs text-muted-foreground truncate">
                        {label}
                      </div>
                      <div className="font-display font-bold text-foreground">
                        {number}
                      </div>
                    </div>
                  </a>
                ),
              )}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // ─── Authenticated view
  return (
    <Layout hideEmergencyButton>
      <div className="container max-w-2xl mx-auto px-4 py-8 flex flex-col gap-8">
        {/* Page Header */}
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-bold text-2xl text-foreground flex items-center gap-2">
            <AlertTriangle size={22} className="text-destructive" aria-hidden />
            Emergency
          </h1>
          <p className="text-sm text-muted-foreground">
            Quickly alert your contacts, share your live location, or call
            emergency services.
          </p>
        </div>

        {/* Active Alert Banner */}
        {activeAlert && (
          <ActiveAlertBanner
            alert={activeAlert}
            onResolve={handleResolve}
            resolving={resolveAlert.isPending}
          />
        )}

        {/* ─── SEND EMERGENCY ALERT ─────────────────────────────── */}
        <section aria-labelledby="send-alert-heading">
          <Card className="border-destructive/30 bg-card shadow-subtle overflow-hidden">
            <CardHeader className="pb-3 bg-destructive/5 border-b border-destructive/15">
              <CardTitle
                id="send-alert-heading"
                className="text-base font-display font-semibold flex items-center gap-2 text-foreground"
              >
                <AlertCircle
                  size={17}
                  className="text-destructive"
                  aria-hidden
                />
                Send Emergency Alert
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5 flex flex-col gap-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Instantly notifies{" "}
                <span className="font-semibold text-foreground">
                  {trustedContacts.length > 0
                    ? `${trustedContacts.length} trusted contact${trustedContacts.length !== 1 ? "s" : ""}`
                    : "your trusted contacts"}
                </span>{" "}
                with your current GPS location. Use only in a genuine emergency.
              </p>

              {trustedContacts.length === 0 && (
                <div
                  data-ocid="emergency.no_contacts_warning"
                  className="flex items-start gap-2 bg-accent/10 border border-accent/30 rounded-xl p-3 text-sm"
                >
                  <AlertCircle
                    size={15}
                    className="text-accent-foreground shrink-0 mt-0.5"
                    aria-hidden
                  />
                  <span className="text-foreground">
                    You have no trusted contacts yet.{" "}
                    <a
                      href="/profile"
                      className="underline underline-offset-2 hover:text-primary transition-colors"
                    >
                      Add contacts in your profile
                    </a>{" "}
                    so they can be notified.
                  </span>
                </div>
              )}

              {!confirmOpen ? (
                <button
                  type="button"
                  data-ocid="emergency.send_alert_button"
                  disabled={triggering || !!activeAlert}
                  onClick={() => setConfirmOpen(true)}
                  aria-label="Send emergency alert to trusted contacts"
                  className={cn(
                    "w-full flex items-center justify-center gap-3 rounded-2xl py-5 px-6",
                    "font-display font-bold text-xl text-destructive-foreground",
                    "bg-destructive shadow-elevated",
                    "transition-smooth focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-destructive/40",
                    "active:scale-[0.98]",
                    triggering || !!activeAlert
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:opacity-90 hover:shadow-[0_8px_32px_rgba(220,60,20,0.35)]",
                  )}
                >
                  {triggering ? (
                    <Loader2 size={24} className="animate-spin" aria-hidden />
                  ) : (
                    <AlertCircle size={24} aria-hidden />
                  )}
                  {triggering
                    ? "Sending Alert…"
                    : activeAlert
                      ? "Alert Already Active"
                      : "Send Emergency Alert"}
                </button>
              ) : (
                <div
                  data-ocid="emergency.confirm_dialog"
                  className="flex flex-col gap-3 border-2 border-destructive/40 rounded-2xl p-4 bg-destructive/5"
                >
                  <p className="font-display font-semibold text-sm text-destructive">
                    Are you sure? This will alert all your trusted contacts.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      data-ocid="emergency.confirm_send_button"
                      onClick={handleTriggerAlert}
                      className="flex-1 bg-destructive text-destructive-foreground font-display font-bold text-base rounded-xl py-3 transition-smooth hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
                    >
                      Yes, Send Now
                    </button>
                    <button
                      type="button"
                      data-ocid="emergency.cancel_send_button"
                      onClick={() => setConfirmOpen(false)}
                      className="flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-muted-foreground border border-border rounded-xl transition-smooth hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X size={14} aria-hidden />
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* ─── LIVE LOCATION SHARING ────────────────────────────── */}
        <section aria-labelledby="live-location-heading">
          <Card className="border-primary/20 bg-card shadow-subtle">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle
                id="live-location-heading"
                className="text-base font-display font-semibold flex items-center gap-2 text-foreground"
              >
                <Radio
                  size={17}
                  className={cn(
                    "transition-colors",
                    locationTracking
                      ? "text-secondary animate-pulse"
                      : "text-primary",
                  )}
                  aria-hidden
                />
                Live Location Sharing
                {locationTracking && (
                  <Badge className="ml-auto text-xs bg-secondary/20 text-secondary border-secondary/40">
                    Active
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5 flex flex-col gap-4">
              {!locationTracking ? (
                <>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Share a live link with your trusted contacts so they can
                    track your position in real time. Your location updates
                    every 15 seconds.
                  </p>
                  <Button
                    data-ocid="emergency.start_sharing_button"
                    size="lg"
                    className="w-full gap-2 font-display font-semibold bg-primary hover:bg-primary/90"
                    onClick={handleStartSharing}
                    disabled={startSession.isPending}
                  >
                    {startSession.isPending ? (
                      <Loader2 size={18} className="animate-spin" aria-hidden />
                    ) : (
                      <Link2 size={18} aria-hidden />
                    )}
                    {startSession.isPending
                      ? "Starting…"
                      : "Start Sharing Location"}
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="share-url"
                      className="text-xs text-muted-foreground uppercase tracking-wide"
                    >
                      Shareable Link
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="share-url"
                        readOnly
                        value={shareUrl ?? ""}
                        data-ocid="emergency.share_url_input"
                        className="flex-1 bg-muted border border-input rounded-lg px-3 py-2 text-sm font-mono text-foreground truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <button
                        type="button"
                        data-ocid="emergency.copy_link_button"
                        onClick={handleCopyLink}
                        aria-label="Copy shareable link"
                        className="p-2.5 rounded-lg border border-border hover:bg-muted transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Copy size={15} aria-hidden />
                      </button>
                    </div>
                  </div>

                  {trustedContacts.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users size={14} aria-hidden />
                      <span>
                        Monitoring:{" "}
                        <span className="text-foreground font-medium">
                          {trustedContacts.map((c) => c.name).join(", ")}
                        </span>
                      </span>
                    </div>
                  )}

                  <Button
                    data-ocid="emergency.stop_sharing_button"
                    size="lg"
                    variant="outline"
                    className="w-full gap-2 font-display font-semibold border-destructive/50 text-destructive hover:bg-destructive/10"
                    onClick={handleStopSharing}
                    disabled={endSession.isPending}
                  >
                    {endSession.isPending ? (
                      <Loader2 size={18} className="animate-spin" aria-hidden />
                    ) : (
                      <StopCircle size={18} aria-hidden />
                    )}
                    {endSession.isPending ? "Stopping…" : "Stop Sharing"}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </section>

        {/* ─── QUICK EMERGENCY CONTACTS ─────────────────────────── */}
        <section aria-labelledby="quick-contacts-heading">
          <h2
            id="quick-contacts-heading"
            className="font-display font-semibold text-foreground mb-3 flex items-center gap-2"
          >
            <Phone size={17} className="text-primary" aria-hidden />
            Quick Emergency Contacts
          </h2>
          <div
            className="grid grid-cols-2 gap-3"
            data-ocid="emergency.quick_contacts.list"
          >
            {EMERGENCY_NUMBERS.map(
              ({ label, number, icon: Icon, color }, idx) => (
                <a
                  key={number}
                  href={`tel:${number}`}
                  data-ocid={`emergency.quick_contact.item.${idx + 1}`}
                  className={cn(
                    "flex items-center gap-3 bg-card border border-border rounded-2xl px-4 py-4",
                    "hover:bg-muted transition-smooth group",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    "active:scale-[0.98]",
                  )}
                  aria-label={`Call ${label}: ${number}`}
                >
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0 group-hover:scale-105 transition-smooth">
                    <Icon size={18} className={color} aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground truncate">
                      {label}
                    </div>
                    <div className="font-display font-bold text-lg text-foreground leading-tight">
                      {number}
                    </div>
                  </div>
                  <ExternalLink
                    size={13}
                    className="ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 transition-smooth"
                    aria-hidden
                  />
                </a>
              ),
            )}
          </div>
        </section>

        <Separator />

        {/* ─── PAST ALERTS HISTORY ──────────────────────────────── */}
        <section aria-labelledby="past-alerts-heading">
          <h2
            id="past-alerts-heading"
            className="font-display font-semibold text-foreground mb-3 flex items-center gap-2"
          >
            <Clock size={17} className="text-muted-foreground" aria-hidden />
            Alert History
          </h2>

          {alertsLoading ? (
            <div
              className="flex flex-col gap-2"
              data-ocid="emergency.history.loading_state"
            >
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : pastAlerts.length === 0 ? (
            <div
              data-ocid="emergency.history.empty_state"
              className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground bg-muted/30 rounded-2xl border border-border"
            >
              <CheckCircle2
                size={28}
                className="text-secondary/60"
                aria-hidden
              />
              <p className="text-sm font-medium">No past alerts</p>
              <p className="text-xs">Stay safe and keep this list empty!</p>
            </div>
          ) : (
            <ul
              className="flex flex-col gap-2"
              data-ocid="emergency.history.list"
            >
              {pastAlerts.map((alert, idx) => (
                <li
                  key={alert.id}
                  data-ocid={`emergency.history.item.${idx + 1}`}
                  className="flex items-start gap-3 bg-card border border-border rounded-xl px-4 py-3"
                >
                  <CheckCircle2
                    size={16}
                    className="text-secondary shrink-0 mt-0.5"
                    aria-hidden
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <div className="text-sm font-medium text-foreground truncate">
                      {formatTimestamp(alert.createdAt)}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono truncate">
                      {formatCoords(alert.location)}
                    </div>
                    {alert.notifiedContacts.length > 0 && (
                      <div className="text-xs text-muted-foreground">
                        Notified: {alert.notifiedContacts.join(", ")}
                      </div>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs shrink-0 text-secondary border-secondary/40 bg-secondary/10"
                  >
                    Resolved
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Separator />

        {/* ─── SAFETY TIPS ──────────────────────────────────────── */}
        <section aria-labelledby="safety-tips-heading" className="pb-4">
          <h2
            id="safety-tips-heading"
            className="font-display font-semibold text-foreground mb-4 flex items-center gap-2"
          >
            <Lightbulb
              size={17}
              className="text-accent-foreground"
              aria-hidden
            />
            Safety Tips
          </h2>
          <div
            className="grid gap-3 sm:grid-cols-2"
            data-ocid="emergency.safety_tips.list"
          >
            {SAFETY_TIPS.map((tip, idx) => (
              <div
                key={tip.title}
                data-ocid={`emergency.safety_tips.item.${idx + 1}`}
                className="flex gap-3 bg-muted/40 border border-border rounded-xl p-4"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <tip.icon size={15} className="text-primary" aria-hidden />
                </div>
                <div className="min-w-0 flex flex-col gap-1">
                  <span className="font-display font-semibold text-sm text-foreground leading-snug">
                    {tip.title}
                  </span>
                  <span className="text-xs text-muted-foreground leading-relaxed">
                    {tip.body}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
