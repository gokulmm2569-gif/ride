---
title: RideNow Design System
status: draft
sources:
  - {planning_artifacts}/prds/prd-ride-2026-08-20/prd.md
  - _bmad/scripts/ride.md
updated: 2026-08-20
colors:
  canvas: '#F4F5F2'
  surface: '#FFFFFF'
  surface-inverse: '#12171A'
  ink: '#172126'
  ink-muted: '#66747A'
  border: '#DCE2E1'
  primary: '#172126'
  primary-foreground: '#FFFFFF'
  accent: '#D9F85A'
  accent-foreground: '#172126'
  info: '#246B7A'
  success: '#207A57'
  warning: '#B66A18'
  error: '#C44747'
  focus: '#246B7A'
typography:
  display:
    fontFamily: 'Plus Jakarta Sans'
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.02'
  display-mobile:
    fontFamily: 'Plus Jakarta Sans'
    fontSize: 42px
    fontWeight: '700'
    lineHeight: '1.06'
  heading:
    fontFamily: 'Plus Jakarta Sans'
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.15'
  body:
    fontFamily: 'DM Sans'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label:
    fontFamily: 'DM Sans'
    fontSize: 13px
    fontWeight: '600'
    lineHeight: '1.3'
  caption:
    fontFamily: 'DM Sans'
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.35'
rounded:
  sm: 8px
  md: 12px
  lg: 18px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
  '8': 64px
components:
  primary-button:
    background: '{colors.accent}'
    foreground: '{colors.accent-foreground}'
    radius: '{rounded.sm}'
  inverse-button:
    background: '{colors.surface-inverse}'
    foreground: '{colors.primary-foreground}'
    radius: '{rounded.sm}'
  input:
    background: '{colors.surface}'
    foreground: '{colors.ink}'
    border: '{colors.border}'
    radius: '{rounded.sm}'
  status-badge:
    radius: '{rounded.sm}'
---

## Brand & Style

RideNow feels like a confident city service: precise enough to trust, energetic enough to move. The central brand idea is **clear movement**. The product should reduce uncertainty at every moment: where the Ride starts, what it costs, who owns the next action, and what happens next.

The visual language is **urban precision with a human pulse**. Dark ink gives navigation and operational surfaces authority. A pale mineral canvas keeps the product from feeling like a fintech terminal. Electric citrus appears only where the user should act or where a route estimate becomes actionable. Teal and green communicate information and success without turning every state into a traffic light.

Use real route/vehicle imagery only where it explains the service. Avoid generic city skylines, fake map textures, neon gradients, glassmorphism, excessive rounded cards, and decorative dashboard graphics.

## Colors

- **Canvas (`#F4F5F2`)** - main page background; quiet and lightly mineral.
- **Surface (`#FFFFFF`)** - forms, ride summaries, tables, and cards.
- **Surface Inverse (`#12171A`)** - navbar, hero panel, driver/admin chrome.
- **Ink (`#172126`)** - primary text and high-confidence actions.
- **Ink Muted (`#66747A`)** - supporting text and metadata; never for essential information alone.
- **Border (`#DCE2E1`)** - dividers and field boundaries.
- **Citrus (`#D9F85A`)** - primary action and selected vehicle; never used for warnings.
- **Teal (`#246B7A`)** - links, focus, route information, and informational status.
- **Green (`#207A57`)** - completed/success states.
- **Amber (`#B66A18`)** - pending or caution states.
- **Red (`#C44747`)** - destructive/error states only.

All state colors must be paired with text/icon labels, not color alone. Validate contrast for every text/background pairing at implementation time; focus uses a 2px `{colors.focus}` ring with a 2px offset.

## Typography

Plus Jakarta Sans is used for display and headings because its geometry feels contemporary and directional. DM Sans handles body copy and controls for dense readability. Load both as explicit web fonts with sensible fallback stacks.

| Role | Size / weight | Use |
|---|---:|---|
| Hero display | 64/700 desktop, 42/700 mobile | Landing headline only |
| Page heading | 32/700 | Surface title |
| Section heading | 22/700 | Page sections |
| Card title | 16/700 | Ride, vehicle, and stat titles |
| Body | 16/400 | Explanatory copy and values |
| Label | 13/600 | Form labels and table headers |
| Caption | 12/500 | Timestamps and secondary metadata |
| Button | 14/700 | Action labels |

Do not use all-caps for sentences. Letter spacing is 0 except the small label style, which may use 0.04em for scanability.

## Layout & Spacing

- **Content max width:** 1200px; booking flow max width 1080px; auth forms max width 440px.
- **Desktop:** 12-column grid, 64px outer margin, 32px gutters.
- **Tablet:** 8-column grid, 32px outer margin, 24px gutters.
- **Mobile:** single column, 20px outer margin, 16px gutters.
- **Section rhythm:** 64px desktop, 48px tablet, 40px mobile.
- **Card padding:** 24px desktop, 20px tablet, 16px mobile.
- **Controls:** 48px minimum height for standard inputs/buttons; 52px for primary booking CTA.
- **Radius:** 8px controls and compact cards, 12px standard panels, 18px feature/hero panels. Avoid pill-shaped containers except compact status badges.

The booking widget is the visual anchor: on desktop it overlaps the hero lower edge; on mobile it becomes the first full-width section after the navigation, never an overlay that hides the route context.

## Elevation & Depth

Hierarchy comes from tonal contrast, alignment, and whitespace. Use one restrained shadow for floating booking confirmation and dialogs: `0 16px 40px rgba(18, 23, 26, 0.12)`. Do not stack shadows on cards. Admin tables use borders and row hover, not floating panels.

## Shapes

Shape language is engineered softness: compact radii, stable dimensions, and no excessive pills. Inputs use a visible label above the field. Vehicle cards use a consistent 96px minimum height and a 2px selected border in `{colors.accent}`. Status badges may use `{rounded.sm}` and a tinted background with a text label.

## Components

- **Navbar:** inverse surface, logo/wordmark left, destination links center/right, profile action at right. Mobile uses a menu button and keeps Book Ride visible.
- **Primary button:** Citrus fill, ink text, 52px booking variant. Hover darkens to `#C4E640`; focus uses the global ring; loading retains width and shows a spinner plus `Booking…`.
- **Secondary button:** White or transparent with ink border; never competes with the primary action.
- **Input:** 48px control, persistent label, location icon only as reinforcement, inline error below. Focus changes border and ring, not layout.
- **Location input:** pickup uses teal route marker; destination uses ink destination marker. Suggestions are keyboard navigable and show locality context.
- **Vehicle card:** icon/illustration, name, short capacity descriptor, estimated fare; selected state includes a visible `Selected` label.
- **Ride card:** route pair, date/time, vehicle, driver when assigned, fare, and status in a two-zone layout. Entire card is clickable; action buttons remain explicit.
- **Status badge:** text plus icon, with Pending amber, Driver Assigned teal, Started blue/teal, Completed green, Cancelled red.
- **Modal/dialog:** one level deep, clear title, consequence-oriented actions, destructive actions use red only for the final confirm.
- **Table:** admin-only; sticky header on desktop, horizontal scroll avoided by responsive column priority on mobile.
- **Toast:** short confirmation/error, announced via `aria-live`; never the sole place for a critical error.
- **Skeleton:** match the final layout dimensions; no bouncing animation.
- **Empty state:** one sentence describing the useful absence plus one next action; no decorative illustration required.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Put route, price, selected vehicle, and next action in the first viewport | Make the hero a marketing wall before booking |
| Use citrus only for primary action and selection | Use accent as a general highlight or status color |
| Use real text labels with icons as reinforcement | Rely on icons, color, or hover alone |
| Use dense tables for admin scanning | Turn admin workflows into a mosaic of decorative cards |
| Make mobile a deliberate stacked flow | Shrink the desktop two-column layout until it breaks |
| Use restrained motion for state change | Add carousels, map flourishes, or perpetual animation |
