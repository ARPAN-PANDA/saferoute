import { cn } from "@/lib/utils";
import { AlertTriangle, Shield, ShieldAlert } from "lucide-react";
import { type SafetyLevel, scoreToLevel } from "../types";

interface SafetyBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const levelConfig: Record<SafetyLevel, { label: string; classes: string }> = {
  safe: {
    label: "Safe",
    classes: "bg-secondary/15 text-secondary border border-secondary/30",
  },
  moderate: {
    label: "Moderate",
    classes: "bg-accent/15 text-accent-foreground border border-accent/40",
  },
  caution: {
    label: "Caution",
    classes: "bg-destructive/15 text-destructive border border-destructive/30",
  },
};

const sizeClasses = {
  sm: "text-xs px-2 py-0.5 gap-1",
  md: "text-sm px-2.5 py-1 gap-1.5",
  lg: "text-base px-3 py-1.5 gap-2",
};

const iconSizes = { sm: 12, md: 14, lg: 16 };

export function SafetyBadge({
  score,
  size = "md",
  showLabel = true,
  className,
}: SafetyBadgeProps) {
  const level = scoreToLevel(score);
  const config = levelConfig[level];

  const IconComponent =
    level === "safe"
      ? Shield
      : level === "moderate"
        ? AlertTriangle
        : ShieldAlert;
  const iconSize = iconSizes[size];

  return (
    <output
      data-ocid="safety_badge"
      aria-label={`Safety: ${config.label} (${score.toFixed(1)}/10)`}
      className={cn(
        "inline-flex items-center rounded-full font-display font-semibold transition-smooth",
        config.classes,
        sizeClasses[size],
        className,
      )}
    >
      <IconComponent size={iconSize} aria-hidden />
      {showLabel && <span>{config.label}</span>}
      <span className="tabular-nums">{score.toFixed(1)}</span>
    </output>
  );
}
