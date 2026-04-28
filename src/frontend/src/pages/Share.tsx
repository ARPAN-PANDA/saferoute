import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "@tanstack/react-router";
import { CheckCircle2, Clock, MapPin, Shield, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { MapView } from "../components/MapView";
import { useLiveLocation } from "../hooks/use-backend";

function formatTime(bigintTs: bigint): string {
  const ms = Number(bigintTs / 1_000_000n);
  return new Date(ms).toLocaleString();
}

export function SharePage() {
  const { sessionId } = useParams({ from: "/share/$sessionId" });
  const {
    data: session,
    isLoading,
    isError,
  } = useLiveLocation(sessionId ?? null);
  const lastUpdateRef = useRef<string>("");

  useEffect(() => {
    if (session?.updatedAt) {
      lastUpdateRef.current = formatTime(session.updatedAt);
    }
  }, [session?.updatedAt]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-subtle">
        <div className="container max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
            <Shield size={14} className="text-primary-foreground" aria-hidden />
          </div>
          <span className="font-display font-bold text-base text-foreground">
            SafeRoute
          </span>
          <span className="text-muted-foreground text-sm">
            — Live Location Share
          </span>
        </div>
      </header>

      <main className="flex-1 container max-w-4xl mx-auto px-4 py-8">
        {isLoading ? (
          <div data-ocid="share.loading_state" className="flex flex-col gap-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-[400px] w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : isError || !session ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="share.error_state"
            className="flex flex-col items-center gap-4 py-20 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
              <XCircle
                size={28}
                className="text-muted-foreground"
                aria-hidden
              />
            </div>
            <h1 className="font-display font-bold text-xl text-foreground">
              Session Not Found
            </h1>
            <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
              This live location session doesn't exist or has expired. Please
              ask the person to share a new link.
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-5"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h1 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
                <MapPin size={18} className="text-destructive" aria-hidden />
                Live Location
              </h1>
              <span
                data-ocid="share.status_badge"
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  session.active
                    ? "bg-secondary/15 text-secondary border-secondary/30"
                    : "bg-muted text-muted-foreground border-border"
                }`}
              >
                {session.active ? (
                  <>
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"
                      aria-hidden
                    />
                    Sharing active
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={11} aria-hidden />
                    Session ended
                  </>
                )}
              </span>
            </div>

            <MapView
              center={session.currentLocation}
              zoom={15}
              className="h-[380px] md:h-[460px] w-full"
            />

            <div
              data-ocid="share.location_panel"
              className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 shadow-subtle"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">
                    Current Location
                  </p>
                  <p className="font-display font-semibold text-sm text-foreground tabular-nums">
                    {session.currentLocation.lat.toFixed(5)},{" "}
                    {session.currentLocation.lng.toFixed(5)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">
                    Last Updated
                  </p>
                  <p className="text-sm text-foreground flex items-center gap-1">
                    <Clock
                      size={12}
                      aria-hidden
                      className="text-muted-foreground"
                    />
                    {formatTime(session.updatedAt)}
                  </p>
                </div>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-xs text-muted-foreground">
                  This location is shared with you as an authorised viewer. Data
                  is encrypted and only accessible via this link.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <footer className="border-t border-border bg-card py-4">
        <div className="container max-w-4xl mx-auto px-4 text-center text-xs text-muted-foreground">
          Powered by <strong className="text-foreground">SafeRoute</strong> —
          Community safety navigation
        </div>
      </footer>
    </div>
  );
}
