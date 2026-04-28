import { MapPin, Navigation } from "lucide-react";
import type { Route, SafetyRating } from "../types";

interface MapViewProps {
  routes?: Route[];
  ratings?: SafetyRating[];
  center?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
}

export function MapView({ center, zoom = 14, className = "" }: MapViewProps) {
  const lat = center?.lat ?? 28.6139;
  const lng = center?.lng ?? 77.209;
  const z = zoom;

  const iframeUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02},${lat - 0.015},${lng + 0.02},${lat + 0.015}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div
      data-ocid="map_view"
      className={`relative rounded-lg overflow-hidden border border-border shadow-subtle bg-muted ${className}`}
    >
      <iframe
        title="SafeRoute Map"
        src={iframeUrl}
        width="100%"
        height="100%"
        className="w-full h-full min-h-[300px]"
        loading="lazy"
        referrerPolicy="no-referrer"
        aria-label={`Map centered at latitude ${lat}, longitude ${lng}, zoom ${z}`}
      />
      <div className="absolute bottom-2 left-2 bg-card/90 backdrop-blur-sm rounded-md px-2 py-1 flex items-center gap-1.5 text-xs text-muted-foreground shadow-subtle border border-border">
        <Navigation size={12} aria-hidden className="text-primary" />
        <span>OpenStreetMap</span>
        <MapPin size={12} aria-hidden className="text-destructive" />
        <span className="tabular-nums">
          {lat.toFixed(4)}, {lng.toFixed(4)}
        </span>
      </div>
    </div>
  );
}
