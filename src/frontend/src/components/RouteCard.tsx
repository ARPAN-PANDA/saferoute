import { cn } from "@/lib/utils";
import {
  ChevronRight,
  Clock,
  Lightbulb,
  Ruler,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Route } from "../types";
import { SafetyBadge } from "./SafetyBadge";

interface RouteCardProps {
  route: Route;
  rank?: number;
  selected?: boolean;
  onSelect?: (route: Route) => void;
  className?: string;
}

function formatDistance(metres: number): string {
  if (metres >= 1000) return `${(metres / 1000).toFixed(1)} km`;
  return `${Math.round(metres)} m`;
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  return `${mins} min`;
}

function avgSegmentProp(
  route: Route,
  prop: "lightingScore" | "crowdScore",
): number {
  if (!route.segments.length) return 0;
  return (
    route.segments.reduce((sum, s) => sum + s[prop], 0) / route.segments.length
  );
}

interface FactorPillProps {
  icon: React.ReactNode;
  label: string;
  value: number;
}

function FactorPill({ icon, label, value }: FactorPillProps) {
  const pct = Math.round(value * 10);
  return (
    <span
      aria-label={`${label}: ${pct}%`}
      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground border border-border"
    >
      {icon}
      <span className="font-medium">{label}</span>
      <span className="tabular-nums text-foreground font-semibold">{pct}%</span>
    </span>
  );
}

export function RouteCard({
  route,
  rank,
  selected = false,
  onSelect,
  className,
}: RouteCardProps) {
  const lighting = avgSegmentProp(route, "lightingScore");
  const crowd = avgSegmentProp(route, "crowdScore");

  return (
    <button
      type="button"
      data-ocid={`route.item.${rank ?? 1}`}
      onClick={() => onSelect?.(route)}
      aria-pressed={selected}
      aria-label={`Route option ${rank ?? 1}: ${formatDistance(route.distanceMetres)}, ${formatDuration(route.estimatedSeconds)}`}
      className={cn(
        "w-full text-left rounded-xl border p-4 transition-smooth group",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "border-primary bg-primary/5 shadow-elevated"
          : "border-border bg-card hover:border-primary/40 hover:shadow-subtle",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          {rank !== undefined && (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "text-xs font-display font-bold rounded-full w-5 h-5 flex items-center justify-center",
                  rank === 1
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {rank}
              </span>
              {rank === 1 && (
                <span className="text-xs font-medium text-secondary">
                  Recommended
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            <SafetyBadge score={route.safetyScore} size="sm" />
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Ruler size={13} aria-hidden />
              {formatDistance(route.distanceMetres)}
            </span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock size={13} aria-hidden />
              {formatDuration(route.estimatedSeconds)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-1">
            <FactorPill
              icon={<Lightbulb size={11} aria-hidden />}
              label="Lighting"
              value={lighting}
            />
            <FactorPill
              icon={<Users size={11} aria-hidden />}
              label="Activity"
              value={crowd}
            />
            <FactorPill
              icon={<ShieldCheck size={11} aria-hidden />}
              label="Safety"
              value={route.safetyScore / 10}
            />
          </div>
        </div>

        <ChevronRight
          size={18}
          aria-hidden
          className={cn(
            "text-muted-foreground mt-1 shrink-0 transition-smooth",
            "group-hover:text-primary group-hover:translate-x-0.5",
          )}
        />
      </div>
    </button>
  );
}
