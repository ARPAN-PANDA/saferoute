import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  Clock,
  History,
  Loader2,
  LogIn,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Shield,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { SafetyBadge } from "../components/SafetyBadge";
import { useAuth } from "../hooks/use-auth";
import {
  useAddTrustedContact,
  useMyProfile,
  useMyRatings,
  useRemoveSavedLocation,
  useRemoveTrustedContact,
  useRouteHistory,
  useUpdateProfile,
  useUpsertSavedLocation,
} from "../hooks/use-backend";
import type {
  AgeRange,
  IdentityGroup,
  SavedLocation,
  TravelMode,
  TrustedContact,
} from "../types";

// ─── Static option maps ────────────────────────────────────────────────────────

const travelModes: { value: TravelMode; label: string; emoji: string }[] = [
  { value: "walking", label: "Walking", emoji: "🚶" },
  { value: "cycling", label: "Cycling", emoji: "🚴" },
  { value: "transit", label: "Transit", emoji: "🚌" },
];

const ageRanges: { value: AgeRange; label: string }[] = [
  { value: "under18", label: "Under 18" },
  { value: "18to30", label: "18–30" },
  { value: "31to60", label: "31–60" },
  { value: "over60", label: "Over 60" },
];

const identityGroups: {
  value: IdentityGroup;
  label: string;
  color: string;
}[] = [
  {
    value: "woman",
    label: "Woman",
    color:
      "bg-secondary/15 text-secondary border-secondary/30 hover:border-secondary/60",
  },
  {
    value: "child",
    label: "Child",
    color:
      "bg-accent/15 text-accent-foreground border-accent/30 hover:border-accent/60",
  },
  {
    value: "elderly",
    label: "Elderly",
    color:
      "bg-primary/15 text-primary border-primary/30 hover:border-primary/60",
  },
  {
    value: "disability",
    label: "Person with disability",
    color: "bg-muted text-foreground border-border hover:border-foreground/40",
  },
  {
    value: "other",
    label: "Other / Prefer not to say",
    color:
      "bg-muted text-muted-foreground border-border hover:border-foreground/30",
  },
];

const identityGroupMap: Record<
  IdentityGroup,
  { label: string; color: string }
> = {
  woman: {
    label: "Woman",
    color: "bg-secondary/15 text-secondary border border-secondary/30",
  },
  child: {
    label: "Child",
    color: "bg-accent/15 text-accent-foreground border border-accent/30",
  },
  elderly: {
    label: "Elderly",
    color: "bg-primary/15 text-primary border border-primary/30",
  },
  disability: {
    label: "Person with disability",
    color: "bg-muted text-foreground border border-border",
  },
  other: {
    label: "Prefer not to say",
    color: "bg-muted text-muted-foreground border border-border",
  },
};

const safetyTagLabels: Record<string, string> = {
  well_lit: "Well lit",
  busy_street: "Busy street",
  police_nearby: "Police nearby",
  cctv: "CCTV",
  dark_alley: "Dark alley",
  isolated: "Isolated",
  unsafe_at_night: "Unsafe at night",
  construction: "Construction",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div data-ocid="profile.loading_state" className="flex flex-col gap-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3"
        >
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-2/3" />
        </div>
      ))}
    </div>
  );
}

// ─── Chip selector ────────────────────────────────────────────────────────────

function ChipSelector<T extends string>({
  options,
  value,
  onChange,
  ocidPrefix,
  activeClass = "bg-primary text-primary-foreground border-primary",
  inactiveClass = "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground",
}: {
  options: { value: T; label: string; color?: string }[];
  value: T;
  onChange: (v: T) => void;
  ocidPrefix: string;
  activeClass?: string;
  inactiveClass?: string;
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {options.map(({ value: v, label, color }) => (
        <button
          type="button"
          key={v}
          data-ocid={`${ocidPrefix}.${v}`}
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            value === v ? (color ?? activeClass) : inactiveClass
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ─── Personal Info Section ────────────────────────────────────────────────────

function PersonalInfoSection() {
  const { data: profile, isLoading } = useMyProfile();
  const updateProfile = useUpdateProfile();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [travelMode, setTravelMode] = useState<TravelMode>(
    profile?.travelMode ?? "walking",
  );
  const [ageRange, setAgeRange] = useState<AgeRange>(
    profile?.ageRange ?? "18to30",
  );
  const [identityGroup, setIdentityGroup] = useState<IdentityGroup>(
    profile?.identityGroup ?? "other",
  );

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({
        displayName,
        travelMode,
        ageRange,
        identityGroup,
      });
      toast.success("Profile updated", {
        description: "Your safety profile has been saved.",
      });
    } catch {
      toast.error("Could not save profile. Please try again.");
    }
  };

  if (isLoading) return <ProfileSkeleton />;

  return (
    <section
      data-ocid="profile.info_panel"
      className="bg-card border border-border rounded-xl p-5 flex flex-col gap-5 shadow-subtle"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display font-semibold text-base text-foreground flex items-center gap-1.5">
          <Shield size={16} className="text-primary" aria-hidden />
          Personal Safety Info
        </h2>
        {profile?.identityGroup && (
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              identityGroupMap[profile.identityGroup].color
            }`}
          >
            {identityGroupMap[profile.identityGroup].label}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            data-ocid="profile.name_input"
            placeholder="How should we address you?"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Travel Mode</Label>
          <ChipSelector
            options={travelModes}
            value={travelMode}
            onChange={setTravelMode}
            ocidPrefix="profile.travel_mode"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>
            Age Range{" "}
            <span className="text-muted-foreground text-xs">(optional)</span>
          </Label>
          <ChipSelector
            options={ageRanges}
            value={ageRange}
            onChange={setAgeRange}
            ocidPrefix="profile.age_range"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>
            Identity Group{" "}
            <span className="text-muted-foreground text-xs">(optional)</span>
          </Label>
          <ChipSelector
            options={identityGroups}
            value={identityGroup}
            onChange={setIdentityGroup}
            ocidPrefix="profile.identity"
            activeClass=""
            inactiveClass="bg-background text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground"
          />
        </div>
      </div>

      <Button
        data-ocid="profile.save_button"
        onClick={handleSave}
        disabled={updateProfile.isPending}
        className="gap-2 self-start"
      >
        {updateProfile.isPending ? (
          <Loader2 size={14} className="animate-spin" aria-hidden />
        ) : (
          <CheckCircle2 size={14} aria-hidden />
        )}
        {updateProfile.isPending ? "Saving…" : "Save Profile"}
      </Button>
    </section>
  );
}

// ─── Saved Locations Section ──────────────────────────────────────────────────

function SavedLocationsSection() {
  const { data: profile } = useMyProfile();
  const upsertLocation = useUpsertSavedLocation();
  const removeLocation = useRemoveSavedLocation();

  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const locations: SavedLocation[] = profile?.savedLocations ?? [];

  const handleAdd = async () => {
    if (!newName.trim() || !newAddress.trim()) return;
    try {
      await upsertLocation.mutateAsync({
        name: newName.trim(),
        address: newAddress.trim(),
        location: { lat: 0, lng: 0 },
      });
      setNewName("");
      setNewAddress("");
      toast.success("Location saved");
    } catch {
      toast.error("Could not save location.");
    }
  };

  const handleRemove = async (name: string) => {
    try {
      await removeLocation.mutateAsync(name);
      toast.success("Location removed");
    } catch {
      toast.error("Could not remove location.");
    }
  };

  return (
    <section
      data-ocid="profile.locations_panel"
      className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 shadow-subtle"
    >
      <h2 className="font-display font-semibold text-base text-foreground flex items-center gap-1.5">
        <MapPin size={16} className="text-secondary" aria-hidden />
        Saved Locations
      </h2>
      <p className="text-sm text-muted-foreground -mt-2">
        Quick-access frequently visited places like Home and Work.
      </p>

      {locations.length === 0 ? (
        <div
          data-ocid="profile.locations_empty_state"
          className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg flex flex-col items-center gap-2"
        >
          <MapPin size={24} className="text-border" aria-hidden />
          <span>No saved locations yet.</span>
          <span className="text-xs">
            Add Home, Work or other frequent spots below.
          </span>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {locations.map((loc, i) => (
            <li
              key={loc.name}
              data-ocid={`profile.location.item.${i + 1}`}
              className="flex items-center gap-3 bg-muted/40 rounded-lg px-3 py-2.5 border border-border"
            >
              <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                <MapPin size={13} className="text-secondary" aria-hidden />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground truncate">
                  {loc.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {loc.address}
                </p>
              </div>
              <button
                type="button"
                data-ocid={`profile.location.delete_button.${i + 1}`}
                onClick={() => handleRemove(loc.name)}
                aria-label={`Remove ${loc.name}`}
                disabled={removeLocation.isPending}
                className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <Trash2 size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-border pt-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">Add Location</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Input
            data-ocid="profile.new_location_name_input"
            placeholder="Name (e.g. Home, Work)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            aria-label="Location name"
          />
          <Input
            data-ocid="profile.new_location_address_input"
            placeholder="Address or description"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            aria-label="Location address"
          />
        </div>
        <Button
          type="button"
          data-ocid="profile.add_location_button"
          variant="outline"
          onClick={handleAdd}
          disabled={
            !newName.trim() || !newAddress.trim() || upsertLocation.isPending
          }
          className="gap-2 self-start"
        >
          {upsertLocation.isPending ? (
            <Loader2 size={14} className="animate-spin" aria-hidden />
          ) : (
            <Plus size={14} aria-hidden />
          )}
          Add Location
        </Button>
      </div>
    </section>
  );
}

// ─── Trusted Contacts Section ─────────────────────────────────────────────────

function TrustedContactsSection() {
  const { data: profile } = useMyProfile();
  const addContact = useAddTrustedContact();
  const removeContact = useRemoveTrustedContact();

  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");

  const contacts: TrustedContact[] = profile?.trustedContacts ?? [];

  const handleAdd = async () => {
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    try {
      await addContact.mutateAsync({
        name: newContactName.trim(),
        phone: newContactPhone.trim(),
        email: newContactEmail.trim(),
      });
      setNewContactName("");
      setNewContactPhone("");
      setNewContactEmail("");
      toast.success("Trusted contact added");
    } catch {
      toast.error("Could not add contact.");
    }
  };

  const handleRemove = async (name: string) => {
    try {
      await removeContact.mutateAsync(name);
      toast.success("Contact removed");
    } catch {
      toast.error("Could not remove contact.");
    }
  };

  return (
    <section
      data-ocid="profile.contacts_panel"
      className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 shadow-subtle"
    >
      <h2 className="font-display font-semibold text-base text-foreground flex items-center gap-1.5">
        <Phone size={16} className="text-destructive" aria-hidden />
        Trusted Contacts
      </h2>
      <p className="text-sm text-muted-foreground -mt-2">
        These contacts will be alerted if you trigger an emergency.
      </p>

      {contacts.length === 0 ? (
        <div
          data-ocid="profile.contacts_empty_state"
          className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg flex flex-col items-center gap-2"
        >
          <User size={24} className="text-border" aria-hidden />
          <span>No trusted contacts yet.</span>
          <span className="text-xs">
            Add someone you trust to receive emergency alerts.
          </span>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {contacts.map((contact, i) => (
            <li
              key={contact.name}
              data-ocid={`profile.contact.item.${i + 1}`}
              className="flex items-center gap-3 bg-muted/40 rounded-lg px-3 py-2.5 border border-border"
            >
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User size={14} className="text-primary" aria-hidden />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <p className="font-medium text-sm text-foreground truncate">
                    {contact.name}
                  </p>
                  <Badge
                    variant="outline"
                    className="text-xs px-1.5 py-0 border-destructive/40 text-destructive shrink-0"
                  >
                    Emergency alerts
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {contact.phone}
                </p>
              </div>
              <button
                type="button"
                data-ocid={`profile.contact.delete_button.${i + 1}`}
                onClick={() => handleRemove(contact.name)}
                aria-label={`Remove ${contact.name}`}
                disabled={removeContact.isPending}
                className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <Trash2 size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-border pt-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">Add Contact</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Input
            data-ocid="profile.new_contact_name_input"
            placeholder="Contact name"
            value={newContactName}
            onChange={(e) => setNewContactName(e.target.value)}
            aria-label="New contact name"
          />
          <Input
            data-ocid="profile.new_contact_phone_input"
            placeholder="Phone number"
            type="tel"
            value={newContactPhone}
            onChange={(e) => setNewContactPhone(e.target.value)}
            aria-label="New contact phone"
          />
        </div>
        <Input
          data-ocid="profile.new_contact_email_input"
          placeholder="Email address (optional)"
          type="email"
          value={newContactEmail}
          onChange={(e) => setNewContactEmail(e.target.value)}
          aria-label="New contact email"
        />
        <Button
          type="button"
          data-ocid="profile.add_contact_button"
          variant="outline"
          onClick={handleAdd}
          disabled={
            !newContactName.trim() ||
            !newContactPhone.trim() ||
            addContact.isPending
          }
          className="gap-2 self-start"
        >
          {addContact.isPending ? (
            <Loader2 size={14} className="animate-spin" aria-hidden />
          ) : (
            <Plus size={14} aria-hidden />
          )}
          Add Contact
        </Button>
      </div>
    </section>
  );
}

// ─── Route History Tab ────────────────────────────────────────────────────────

function RouteHistoryTab() {
  const { data: history, isLoading } = useRouteHistory();

  if (isLoading) {
    return (
      <div
        data-ocid="route_history.loading_state"
        className="flex flex-col gap-3 py-2"
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-xl p-4 flex flex-col gap-2"
          >
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div
        data-ocid="route_history.empty_state"
        className="text-center py-16 flex flex-col items-center gap-3 text-muted-foreground"
      >
        <History size={36} className="text-border" aria-hidden />
        <p className="font-medium text-foreground">No routes yet</p>
        <p className="text-sm max-w-xs">
          Your completed routes will appear here so you can quickly replay them.
        </p>
        <Button
          type="button"
          data-ocid="route_history.plan_route_button"
          variant="outline"
          className="mt-2 gap-1.5"
          onClick={() => {
            window.location.href = "/";
          }}
        >
          <Navigation size={14} aria-hidden />
          Plan a route
        </Button>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3 py-1">
      {history.map((entry, i) => (
        <li key={entry.routeId} className="group">
          <a
            href={`/?route=${entry.routeId}`}
            data-ocid={`route_history.item.${i + 1}`}
            className="bg-card border border-border rounded-xl p-4 flex items-start gap-3 shadow-subtle hover:shadow-elevated transition-smooth cursor-pointer group block no-underline"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Navigation size={14} className="text-primary" aria-hidden />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-medium text-foreground truncate min-w-0">
                  <span className="truncate">{entry.origin}</span>
                  <span className="text-muted-foreground mx-1">→</span>
                  <span className="truncate">{entry.destination}</span>
                </p>
                <SafetyBadge score={entry.safetyScore} size="sm" />
              </div>
              <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <Clock size={11} aria-hidden />
                {formatTimestamp(entry.timestamp)}
              </div>
            </div>
            <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-smooth shrink-0 mt-1">
              Re-open →
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// ─── My Ratings Tab ───────────────────────────────────────────────────────────

function MyRatingsTab() {
  const { data: ratings, isLoading } = useMyRatings();

  if (isLoading) {
    return (
      <div
        data-ocid="my_ratings.loading_state"
        className="flex flex-col gap-3 py-2"
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-xl p-4 flex flex-col gap-2"
          >
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (!ratings || ratings.length === 0) {
    return (
      <div
        data-ocid="my_ratings.empty_state"
        className="text-center py-16 flex flex-col items-center gap-3 text-muted-foreground"
      >
        <Star size={36} className="text-border" aria-hidden />
        <p className="font-medium text-foreground">No ratings submitted yet</p>
        <p className="text-sm max-w-xs">
          Help your community stay safe by rating streets and areas on the map.
        </p>
        <Button
          type="button"
          data-ocid="my_ratings.rate_button"
          variant="outline"
          className="mt-2 gap-1.5"
          onClick={() => {
            window.location.href = "/";
          }}
        >
          <MapPin size={14} aria-hidden />
          Rate a location
        </Button>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3 py-1">
      {ratings.map((rating, i) => (
        <li
          key={rating.id}
          data-ocid={`my_ratings.item.${i + 1}`}
          className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 shadow-subtle"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground truncate">
                {rating.streetName}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star
                    key={`star-${si + 1}`}
                    size={12}
                    aria-hidden
                    className={
                      si < rating.stars
                        ? "text-accent fill-accent"
                        : "text-border"
                    }
                  />
                ))}
                <span className="text-xs text-muted-foreground ml-1">
                  {rating.stars}/5
                </span>
              </div>
            </div>
            <SafetyBadge score={rating.stars * 2} size="sm" />
          </div>

          {rating.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {rating.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground"
                >
                  {safetyTagLabels[tag] ?? tag}
                </span>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock size={10} aria-hidden />
            {formatTimestamp(rating.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}

// ─── Login Prompt ─────────────────────────────────────────────────────────────

function LoginPrompt({ login }: { login: () => void }) {
  return (
    <Layout>
      <div className="container max-w-2xl mx-auto px-4 py-20 flex flex-col items-center gap-6 text-center">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center shadow-subtle">
          <Shield size={32} className="text-primary" aria-hidden />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="font-display font-bold text-2xl text-foreground">
            Your Safety Profile
          </h1>
          <p className="text-muted-foreground leading-relaxed max-w-sm">
            Sign in to manage your safety preferences, trusted contacts, saved
            locations, and view your route history.
          </p>
        </div>
        <div
          data-ocid="profile.login_prompt_card"
          className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center gap-4 w-full max-w-sm shadow-subtle"
        >
          <div className="flex flex-col gap-1 text-center">
            <p className="font-semibold text-sm text-foreground">
              Secure login with Internet Identity
            </p>
            <p className="text-xs text-muted-foreground">
              No password needed. Uses your device's authentication.
            </p>
          </div>
          <Button
            data-ocid="profile.signin_button"
            onClick={login}
            className="gap-2 w-full"
            size="lg"
          >
            <LogIn size={16} aria-hidden />
            Sign in with Internet Identity
          </Button>
        </div>
      </div>
    </Layout>
  );
}

// ─── Profile Header ───────────────────────────────────────────────────────────

function ProfileHeader() {
  const { data: profile } = useMyProfile();
  const { principal } = useAuth();

  const groupMeta = profile?.identityGroup
    ? identityGroupMap[profile.identityGroup]
    : null;

  return (
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shadow-subtle shrink-0">
        <User size={24} className="text-primary" aria-hidden />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="font-display font-bold text-xl text-foreground">
            {profile?.displayName || "My Profile"}
          </h1>
          {groupMeta && (
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${groupMeta.color}`}
            >
              {groupMeta.label}
            </span>
          )}
        </div>
        {principal && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {principal.toText().slice(0, 24)}…
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function ProfilePage() {
  const { isAuthenticated, login } = useAuth();
  const { isLoading } = useMyProfile();

  if (!isAuthenticated) {
    return <LoginPrompt login={login} />;
  }

  return (
    <Layout>
      <div className="bg-muted/30 border-b border-border">
        <div className="container max-w-3xl mx-auto px-4 py-6">
          {isLoading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="w-14 h-14 rounded-2xl" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
            </div>
          ) : (
            <ProfileHeader />
          )}
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Tabs defaultValue="settings" data-ocid="profile.tabs">
            <TabsList
              className="mb-6 w-full sm:w-auto"
              data-ocid="profile.tabs_list"
            >
              <TabsTrigger
                value="settings"
                data-ocid="profile.settings_tab"
                className="gap-1.5"
              >
                <User size={14} aria-hidden />
                Settings
              </TabsTrigger>
              <TabsTrigger
                value="history"
                data-ocid="profile.history_tab"
                className="gap-1.5"
              >
                <History size={14} aria-hidden />
                Route History
              </TabsTrigger>
              <TabsTrigger
                value="ratings"
                data-ocid="profile.ratings_tab"
                className="gap-1.5"
              >
                <Star size={14} aria-hidden />
                My Ratings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="settings" className="flex flex-col gap-5 mt-0">
              <PersonalInfoSection />
              <SavedLocationsSection />
              <TrustedContactsSection />
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              <RouteHistoryTab />
            </TabsContent>

            <TabsContent value="ratings" className="mt-0">
              <MyRatingsTab />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </Layout>
  );
}
