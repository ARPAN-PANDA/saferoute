import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  AlertTriangle,
  Loader2,
  LogIn,
  LogOut,
  Map as MapIcon,
  Menu,
  Shield,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { EmergencyButton } from "./EmergencyButton";
import { Footer } from "./Footer";

const navLinks = [
  { to: "/", label: "Map", icon: MapIcon },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/emergency", label: "Emergency", icon: AlertTriangle },
] as const;

interface LayoutProps {
  children: React.ReactNode;
  hideEmergencyButton?: boolean;
}

export function Layout({ children, hideEmergencyButton = false }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, isLoggingIn, login, logout } = useAuth();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-subtle">
        <div className="container max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            data-ocid="nav.logo_link"
            className="flex items-center gap-2 transition-smooth hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
            aria-label="SafeRoute home"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-subtle">
              <Shield
                size={16}
                className="text-primary-foreground"
                aria-hidden
              />
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight">
              SafeRoute
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1"
          >
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active =
                pathname === to || (to !== "/" && pathname.startsWith(to));
              return (
                <Link
                  key={to}
                  to={to}
                  data-ocid={`nav.${label.toLowerCase()}_link`}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-smooth",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={15} aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Auth Button */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Button
                data-ocid="nav.logout_button"
                variant="outline"
                size="sm"
                onClick={logout}
                className="hidden md:flex items-center gap-1.5"
              >
                <LogOut size={14} aria-hidden />
                Sign out
              </Button>
            ) : (
              <Button
                data-ocid="nav.login_button"
                variant="default"
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="hidden md:flex items-center gap-1.5"
              >
                {isLoggingIn ? (
                  <Loader2 size={14} className="animate-spin" aria-hidden />
                ) : (
                  <LogIn size={14} aria-hidden />
                )}
                {isLoggingIn ? "Signing in…" : "Sign in"}
              </Button>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              data-ocid="nav.mobile_menu_toggle"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {mobileMenuOpen ? (
                <X size={20} aria-hidden />
              ) : (
                <Menu size={20} aria-hidden />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card px-4 pb-4 pt-2 flex flex-col gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active =
                pathname === to || (to !== "/" && pathname.startsWith(to));
              return (
                <Link
                  key={to}
                  to={to}
                  data-ocid={`nav.mobile_${label.toLowerCase()}_link`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={16} aria-hidden />
                  {label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-border">
              {isAuthenticated ? (
                <Button
                  data-ocid="nav.mobile_logout_button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full gap-1.5"
                >
                  <LogOut size={14} aria-hidden /> Sign out
                </Button>
              ) : (
                <Button
                  data-ocid="nav.mobile_login_button"
                  variant="default"
                  size="sm"
                  onClick={() => {
                    login();
                    setMobileMenuOpen(false);
                  }}
                  disabled={isLoggingIn}
                  className="w-full gap-1.5"
                >
                  {isLoggingIn ? (
                    <Loader2 size={14} className="animate-spin" aria-hidden />
                  ) : (
                    <LogIn size={14} aria-hidden />
                  )}
                  {isLoggingIn ? "Signing in…" : "Sign in"}
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-background">{children}</main>

      <Footer />

      {!hideEmergencyButton && (
        <EmergencyButton
          onTrigger={() => {
            navigate({ to: "/emergency" });
          }}
        />
      )}
    </div>
  );
}
