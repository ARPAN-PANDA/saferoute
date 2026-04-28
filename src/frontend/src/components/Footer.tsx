import { Separator } from "@/components/ui/separator";
import { ExternalLink, Mail, Phone, Shield } from "lucide-react";

const emergencyNumbers = [
  { label: "Emergency", number: "112" },
  { label: "Women Helpline", number: "1091" },
  { label: "Child Helpline", number: "1098" },
  { label: "Senior Citizen", number: "14567" },
];

const currentYear = new Date().getFullYear();
const hostname =
  typeof window !== "undefined"
    ? encodeURIComponent(window.location.hostname)
    : "";
const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`;

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container max-w-5xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Shield className="text-primary" size={20} aria-hidden />
              <span className="font-display font-bold text-foreground text-lg">
                SafeRoute
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Community-powered safety navigation for women, children, and
              elderly. Your safety is our priority — any time, any place.
            </p>
          </div>

          {/* Emergency Numbers */}
          <div className="flex flex-col gap-3">
            <h3 className="font-display font-semibold text-sm text-foreground uppercase tracking-wide">
              Emergency Numbers
            </h3>
            <ul className="flex flex-col gap-2">
              {emergencyNumbers.map(({ label, number }) => (
                <li key={label} className="flex items-center gap-2">
                  <Phone
                    size={13}
                    aria-hidden
                    className="text-destructive shrink-0"
                  />
                  <span className="text-sm text-muted-foreground">
                    {label}:
                  </span>
                  <a
                    href={`tel:${number}`}
                    className="text-sm font-semibold text-foreground transition-smooth hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                    aria-label={`Call ${label} at ${number}`}
                  >
                    {number}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Privacy */}
          <div className="flex flex-col gap-3">
            <h3 className="font-display font-semibold text-sm text-foreground uppercase tracking-wide">
              Support & Privacy
            </h3>
            <ul className="flex flex-col gap-2">
              <li>
                <a
                  href="mailto:support@saferoute.app"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-smooth hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  <Mail size={13} aria-hidden />
                  support@saferoute.app
                </a>
              </li>
              <li>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Your location data is encrypted and never shared without your
                  consent. Trusted contacts only receive alerts you authorise.
                </p>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>© {currentYear} SafeRoute. Safety for everyone.</span>
          <span className="flex items-center gap-1">
            Built with love using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-primary hover:underline transition-smooth focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded"
            >
              caffeine.ai
              <ExternalLink size={10} aria-hidden />
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
