# Design Brief — SafeRoute

## Purpose & Tone
Safety-first navigation for vulnerable populations (women, children, elderly). Calm, institutional + human. Reassuring guide, not surveillance system.

## Visual Direction
Clean minimalism with intentional warmth. Every zone elevated. Soft, approachable, trustworthy. No dark/moody aesthetics — warm neutrals maintain cohesion.

## Color Palette

| Token | OKLCH | Purpose |
|-------|-------|---------|
| Primary | 0.55 0.10 210 | Deep teal/cyan — trust, navigation, core actions |
| Secondary | 0.68 0.13 142 | Warm green — safe routes, affirmation |
| Accent | 0.70 0.15 80 | Amber/yellow — caution zones, alerts |
| Destructive | 0.58 0.25 20 | Red-orange — emergency, urgent actions |
| Muted | 0.92 0.01 210 | Warm grey with teal undertone — secondary text |
| Background | 0.98 0.01 210 | Off-white with teal undertone |

## Typography
**Display**: Space Grotesk (geometric, contemporary, trustworthy) — headers, call-outs
**Body**: Plus Jakarta Sans (warm, generous, readable) — prose, labels, UI text
**Mono**: JetBrains Mono (functional) — code snippets, data display

## Structural Zones

| Zone | Treatment | Rationale |
|------|-----------|-----------|
| Header | White card with `shadow-elevated`, slight backdrop blur | Grounded prominence, safe navigation landmark |
| Content (map/routes) | `bg-background` with card-based sections, `shadow-subtle` | Visual hierarchy through elevation |
| Emergency button | `bg-destructive`, prominent, accessible focus | Urgent but not alarming — clear hierarchy |
| Footer | `border-t border-border`, `bg-muted/30` | Grounded closure, secondary information |
| Sidebar (contacts) | `bg-card`, `shadow-subtle`, teal accent on hover | Cohesive with design system |

## Shape Language
**Primary radius**: 12px (cards, buttons, large UI)
**Secondary radius**: 8px (modal, input, medium components)
**Accent radius**: 4px (small UI, badges)
No hard edges — soft radius communicates human, approachable design.

## Spacing & Rhythm
**Density**: Generous breathing room (16px–24px gaps). Vulnerable users need clear, readable interfaces.
**Grid**: 4px base unit. Scale: 4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px.

## Motion & Animation
**Default transition**: `transition-smooth` (0.3s cubic-bezier). Smooth, unhurried, calm.
**No animations**: Bouncy or playful effects trivialize safety. Entrance animations reserved for critical alerts only.

## Component Patterns
- **Buttons**: Semantic colors (primary for safe routes, destructive for emergency, accent for caution).
- **Cards**: Minimal `shadow-subtle` or `shadow-elevated` for depth. Clean borders with `border-border`.
- **Forms**: Warm input fields, accessible focus states via `ring-primary`.
- **Status indicators**: Green (safe), yellow (caution), red (danger) mapped to semantic tokens.

## Signature Detail
**Safety badge system**: Route safety badges use semantic colors (green/yellow/red) with confidence-level icons (lighting, crowd density, CCTV). Color-coded segments on map preserve visual hierarchy while reinforcing safety narrative.

## Differentiation
Warm institutional design that prioritizes reassurance over alarm. Teal primary with green secondary creates a cohesive "trust + confirmation" narrative. Destructive red for emergency is urgent but not neon-glow or dystopian. Font choice (Space Grotesk + Plus Jakarta Sans) conveys contemporary professionalism without coldness.
