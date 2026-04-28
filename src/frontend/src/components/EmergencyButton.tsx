import { cn } from "@/lib/utils";
import { AlertCircle, PhoneCall, X } from "lucide-react";
import { useState } from "react";

interface EmergencyButtonProps {
  onTrigger?: () => void;
  className?: string;
}

export function EmergencyButton({
  onTrigger,
  className,
}: EmergencyButtonProps) {
  const [confirming, setConfirming] = useState(false);

  const handleFirstPress = () => setConfirming(true);
  const handleConfirm = () => {
    setConfirming(false);
    onTrigger?.();
  };
  const handleCancel = () => setConfirming(false);

  if (confirming) {
    return (
      <div
        data-ocid="emergency.dialog"
        className={cn(
          "fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2",
          className,
        )}
      >
        <div className="bg-card border border-destructive/30 rounded-xl shadow-elevated p-4 flex flex-col gap-3 max-w-xs">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle size={18} aria-hidden />
            <span className="font-display font-semibold text-sm">
              Confirm Emergency Alert?
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            This will notify your trusted contacts with your current location.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              data-ocid="emergency.confirm_button"
              onClick={handleConfirm}
              className="flex-1 bg-destructive text-destructive-foreground text-sm font-semibold rounded-lg py-2 px-3 transition-smooth hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
            >
              Send Alert
            </button>
            <button
              type="button"
              data-ocid="emergency.cancel_button"
              onClick={handleCancel}
              className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground rounded-lg border border-border transition-smooth hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={14} aria-hidden />
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      data-ocid="emergency.open_modal_button"
      onClick={handleFirstPress}
      aria-label="Trigger emergency alert"
      className={cn(
        "fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-destructive text-destructive-foreground",
        "rounded-full px-5 py-3.5 shadow-elevated font-display font-bold text-sm",
        "transition-smooth hover:scale-105 hover:shadow-[0_8px_32px_rgba(220,60,20,0.35)]",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-destructive/50",
        "active:scale-95",
        className,
      )}
    >
      <PhoneCall size={18} aria-hidden />
      SOS
    </button>
  );
}
