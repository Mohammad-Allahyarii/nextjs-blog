---
name: "نام‌بلاگ — Editorial Paper Design System"
description: "Warm, tactile Persian (RTL) editorial blog design system inspired by a writer's desk and ruled notebook, built on warm paper, hairline borders, and terracotta accents."
---

## Overview

**نام‌بلاگ** is a modern Persian (Farsi, RTL) multi-topic blog dedicated to thoughtful writing, essays, and ideas. The visual language evokes a writer's desk and physical notebook: warm cream paper, crisp white card surfaces, hairline warm borders, and subtle tactile elevation.

- **Audience:** Persian-speaking readers, essayists, and thinkers looking for calm, distraction-free reading and writing.
- **Design Style:** Modern Tactile Editorial — clean hierarchy, generous breathing room, and paper-like surfaces without SaaS tropes, gradients, or glassmorphism.
- **Directionality:** Full Right-to-Left (`dir="rtl"` on `<html>`, `lang="fa"`).
- **Do's and Don'ts:**
  - **Do** use warm paper (`#FBF9F5`), white cards (`#FFFFFF`), hairline borders (`#E8E2D9`), and terracotta (`#B5472D`) as the single primary accent.
  - **Do** keep `Vazirmatn` upright with zero letter-spacing (`0px`), `1.8` line-height for body text, and `1.4` line-height for headings.
  - **Do** use `14px` radius for cards, `10px` for controls, and `9999px` (pill) for category chips.
  - **Don't** use blue, purple, or teal anywhere in surfaces, icons, borders, or illustrations.
  - **Don't** use gradients, glassmorphism (`backdrop-blur`), italics, or letter-spacing.

## Colors

The palette is anchored in warm paper neutrals and a single terracotta accent (`#B5472D`), paired with a soft terracotta tint (`#F8E6DE` / `#8A3420`) for category chips and a warm amber marker (`#F5B544`) reserved exclusively for the hand-drawn underline in the hero title.

```yaml
colors:
  surface: "#FBF9F5"
  surface-card: "#FFFFFF"
  surface-notebook: "#FEFCF8"
  surface-subtle: "#F2F0ED"
  on-surface: "#1B1C1A"
  on-surface-muted: "#5E5E5C"
  on-surface-subtle: "#6D6D6B"
  border-hairline: "#E8E2D9"
  rule-line: "#EAE3D7"
  primary: "#B5472D"
  on-primary: "#FFFFFF"
  primary-hover: "#8A3420"
  chip-surface: "#F8E6DE"
  on-chip: "#8A3420"
  amber-marker: "#F5B544"
  margin-rule: "#D97C67"
  ink-dark: "#30312E"
  dark-surface: "#14110F"
  dark-surface-card: "#1C1815"
  dark-surface-notebook: "#191512"
  dark-surface-subtle: "#241F1B"
  dark-on-surface: "#F5F1EC"
  dark-on-surface-muted: "#A8A29A"
  dark-border-hairline: "#2E2823"
  dark-rule-line: "#2B2520"
  dark-primary: "#F2906F"
  dark-on-primary: "#14110F"
  dark-primary-hover: "#E27D5C"
  dark-chip-surface: "#382721"
  dark-on-chip: "#F2906F"
```

## Typography

All text uses **Vazirmatn** across display, heading, body, and label roles. Italics and letter-spacing are disabled (`0px`) to preserve clean Persian ligatures and kerning. Headings use a tight `1.4` line-height; body and UI copy use an airy `1.8` line-height.

```yaml
typography:
  display-lg:
    fontFamily: "Vazirmatn"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 1.4
    letterSpacing: 0px
  display-lg-mobile:
    fontFamily: "Vazirmatn"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.4
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Vazirmatn"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0px
  headline-md:
    fontFamily: "Vazirmatn"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0px
  title-lg:
    fontFamily: "Vazirmatn"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0px
  title-md:
    fontFamily: "Vazirmatn"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0px
  body-lg:
    fontFamily: "Vazirmatn"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0px
  body-md:
    fontFamily: "Vazirmatn"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0px
  body-sm:
    fontFamily: "Vazirmatn"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0px
  label-lg:
    fontFamily: "Vazirmatn"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0px
  label-md:
    fontFamily: "Vazirmatn"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
  label-sm:
    fontFamily: "Vazirmatn"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
```

## Layout & Spacing

Designed for a **1440px** desktop canvas using a centered `1200px` content container with `32px` side gutters and a strict **8px spacing grid**. Sections breathe with `48px` to `64px` vertical rhythm, while card internals use `24px` padding and `16px`–`24px` grid gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  section-lg: 64px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on warm tonal contrast (`#FBF9F5` paper ground vs. `#FFFFFF` card surfaces), `1px` hairline warm borders (`#E8E2D9`), and very soft warm shadows. Cards rest flat with a barely-there shadow and lift gently (`-translate-y-1`) with a slightly deeper warm shadow on hover.

## Shapes

Cards use a consistent `14px` corner radius, interactive controls (buttons, inputs, icon buttons) use `10px`, and category chips and avatars use full pills (`9999px`).

```yaml
rounded:
  sm: 8px
  control: 10px
  card: 14px
  full: 9999px
```

## Motion & Micro-interaction

Motion is tactile and restrained. Button and link color transitions settle in `150ms`, and card hover lifts settle in `200ms` using `ease-out`. Nothing loops or pulses.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  card-lift:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Thoughtful, literary, warm, and unhurried. Written in natural contemporary Persian without corporate buzzwords or translation-ese.
- **Numbers & Dates:** All digits, reading times, post counts, and ranked lists use Persian numerals (`۱`, `۲`, `۳`...) and Solar Hijri dates (e.g., «۲۴ آذر ۱۴۰۵»).
- **Action labels:** Clear, concise Persian verbs («بنویس»، «مرور نوشته‌ها ←»، «ورود»).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
