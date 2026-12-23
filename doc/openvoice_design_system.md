---
name: "OpenVoice Design System"
description: "Editorial-social design system for OpenVoice, a privacy-focused, pseudonymous public-opinion platform."
---

## Overview

OpenVoice is an international, privacy-focused, pseudonymous public-opinion social platform. Its visual language is **editorial-social**: combining the calm readability of a modern publishing platform, the intuitive navigation of a social network, and the crisp structural clarity of a contemporary discussion tool.

The interface feels independent, trustworthy, intelligent, neutral, and respectful. It avoids political partisanship, sensationalism, excessive gradients, glassmorphism, neon accents, or heavy shadows. Light mode is the primary experience, built on warm off-white neutrals (`#F6F7F2`), crisp white cards (`#FFFFFF`), high-contrast ink (`#111311`), and a restrained lime accent (`#C8F031`) reserved strictly for active markers, highlights, and unread indicators. All color tokens are structured for straightforward dark-theme extension in future releases.

## Colors

OpenVoice uses solid, high-contrast neutral surfaces paired with purposeful semantic tokens. **Agree** (`#2F6B1F`) and **Disagree** (`#B3383F`) are reserved exclusively for opinion voting actions and vote result distributions, never for decorative purposes. Every voting indicator pairs color with explicit text labels and numerical percentages.

```yaml
colors:
  brand-primary: "#111311"
  on-brand-primary: "#FFFFFF"
  brand-primary-hover: "#2A2E29"
  brand-accent: "#C8F031"
  on-brand-accent: "#111311"
  brand-dark: "#1A1F14"
  on-brand-dark: "#FFFFFF"
  agree: "#2F6B1F"
  on-agree: "#FFFFFF"
  agree-surface: "#EBF4E8"
  on-agree-surface: "#1E4614"
  disagree: "#B3383F"
  on-disagree: "#FFFFFF"
  disagree-surface: "#FBECEC"
  on-disagree-surface: "#7F2328"
  background: "#F6F7F2"
  on-background: "#111311"
  surface: "#FFFFFF"
  on-surface: "#111311"
  surface-secondary: "#ECEEE6"
  on-surface-secondary: "#111311"
  text-primary: "#111311"
  text-secondary: "#5F655C"
  border: "#E2E5DA"
  success: "#067647"
  on-success: "#FFFFFF"
  success-surface: "#ECFDF3"
  on-success-surface: "#055A36"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-surface: "#FEF3C7"
  on-warning-surface: "#78350F"
  danger: "#B42318"
  on-danger: "#FFFFFF"
  danger-surface: "#FEF2F2"
  on-danger-surface: "#7F1D1D"
```

## Typography

**Inter** serves as the primary typeface across marketing and application surfaces, chosen for its neutral editorial clarity, open counters, and tabular numeral support (`tabular-nums` for all vote counts, percentages, and timestamps). **JetBrains Mono** is used for recovery codes and technical identifiers. Icons use **Material Symbols Outlined** (stroke weight 300/400, unfilled by default) for a consistent, minimal line-icon language.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.5px
```

## Layout & Spacing

OpenVoice is built on a strict **4px spacing foundation**.

- **Desktop (1280px and above):** Three-column social application shell. Left navigation sidebar (`256px` expanded, `76px` collapsed), centered main opinion feed (`650px` optimal reading width), and right discovery rail (`300px`). Content never stretches unnecessarily on 1440px or 1920px displays.
- **Tablet (768px–1279px):** Sidebar collapses to an icon rail (`76px`) or slide-over drawer; the right discovery panel hides to prioritize the main reading column.
- **Mobile (below 768px):** Single-column layout with a compact top header, slide-out navigation drawer, and a 5-item bottom navigation bar (**Home**, **Explore**, **Create**, **Notifications**, **Profile**). Forms and the Opinion Composer adapt to full-width or full-screen sheets with zero horizontal overflow.

```yaml
spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-5: 20px
  space-6: 24px
  space-8: 32px
  space-10: 40px
  space-12: 48px
  space-16: 64px
  space-20: 80px
```

## Elevation & Depth

Hierarchy is established primarily through **surface contrast and crisp 1px borders** (`#E2E5DA`) rather than heavy drop shadows. Cards sit on `#FFFFFF` over the `#F6F7F2` canvas. Subtle ambient shadows (`0 1px 2px rgba(17, 19, 17, 0.04)`) are used sparingly on floating menus, modals, and the sticky navigation header. Glassmorphism and backdrop blurs are avoided across the application.

## Shapes

The radius system balances approachability with editorial structure. Interactive controls use crisp `8px`–`12px` corners, content cards use `16px`, and marketing containers use `20px`–`24px`. Status badges, category chips, and avatars use full pill rounding.

```yaml
rounded:
  sm: 8px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained, functional, and respects `prefers-reduced-motion`. Interactive button and vote state transitions settle in `120ms`; drawers and modals enter in `220ms` with smooth deceleration and exit in `150ms`. No decorative looping animations are used.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Clear, calm, neutral, and matter-of-fact. Communicate privacy responsibly using terms like *pseudonymous identity*, *data minimization*, and *privacy-focused engineering*. Never claim absolute anonymity, untraceability, or "government-proof" security.
- **Capitalisation:** Sentence case for headings, buttons, navigation items, and form labels; Title Case for the brand name (**OpenVoice**) and category names (**Public Services**, **Technology**, **Education**, **Economy**, **Society**, **Environment**).
- **Action Labels:** Verb-first and outcome-specific (`Publish Opinion`, `Save Recovery Code`, `Revoke Session`, `Mark All as Read`) rather than generic `Submit` or `OK`.
- **Sample Data:** Clearly labeled demonstration data (`Agree: 72%`, `Disagree: 28%`, `500 votes`) with varied pseudonymous handles (`@civic_transit`, `@nordic_reader`, `@urban_planner_k`).
- **Scope Guardrails:** No private messaging, DMs, chat inboxes, email/phone/social registration, or admin/moderator dashboards.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
