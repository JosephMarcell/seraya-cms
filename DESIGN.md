# Seraya — Design Specification

> Direct-to-customer store for bags hand-woven by Indigenous communities of the Borneo interior.
> Modern, elegant, bright.

| | |
|---|---|
| **Scope** | Landing page (mobile → desktop), Product Detail Page, Master Setting (CMS admin) |
| **Stack target** | Next.js 16 (App Router) · Tailwind CSS v4 · TypeScript |
| **Status** | v0.1 — design spec, not yet implemented |

---

## Table of contents

1. [Brand foundation](#1-brand-foundation)
2. [Design tokens](#2-design-tokens)
3. [Component library](#3-component-library)
4. [Landing page](#4-landing-page)
5. [Product detail page](#5-product-detail-page)
6. [Master Setting (CMS admin)](#6-master-setting-cms-admin)
7. [Imagery, content & accessibility](#7-imagery-content--accessibility)
8. [Out of scope & next steps](#8-out-of-scope--next-steps)

---

## 1. Brand foundation

### 1.1 Who Seraya is

Seraya sells everyday bags woven by hand by Indigenous weaving communities deep in Borneo's forests. The patterns, fibres and natural dyes are centuries old. The silhouettes are made for today: clean, structured, light, and easy to wear in a city.

The website should feel like a **bright, sunlit gallery**: lots of air, large photography, and quiet UI that lets the weave carry the colour.

### 1.2 Voice

| Do | Don't |
|---|---|
| Warm, confident, specific ("Woven over 9 days in Sungai Utik") | Vague luxury filler ("Timeless elegance redefined") |
| Credit weavers and communities by name, with consent | Call the work "exotic", "tribal" or "primitive" |
| Short sentences, plain English | Long, flowery paragraphs |
| Talk about materials and process | Over-promise ("lasts forever") |

### 1.3 Design principles

1. **Photography first.** Images do the selling. UI chrome stays thin, neutral and out of the way.
2. **Edge-to-edge confidence.** Key image sections (categories, feature duo, hero) run full-bleed with **no horizontal margin** and no gaps.
3. **Quiet UI, bright accents.** A cream and ink base. Terracotta and turmeric appear in small, deliberate doses: CTAs, badges, highlights.
4. **Craft is credited.** Every product links back to its weaver or community and the story of its weave.
5. **Everything is configurable.** Each section is a block whose content, layout variant and visibility are controlled from the Master Setting (§6). Nothing on the landing page or PDP is hard-coded copy.

---

## 2. Design tokens

All tokens are written as **Tailwind v4 `@theme` variables** so they can be pasted into `src/app/globals.css` during implementation. Utility classes then come for free (for example `bg-cream`, `text-ink`, `font-display`).

### 2.1 Color

| Token | Hex | Role |
|---|---|---|
| `--color-cream` | `#FAF7F2` | Page background |
| `--color-sand` | `#EFEBE5` | Surface: **product image background**, input fills, skeletons |
| `--color-line` | `#E2DDD5` | Dividers, borders, input outlines |
| `--color-ink` | `#1C1A17` | Primary text, icons, primary button fill |
| `--color-stone` | `#6E675F` | Secondary/muted text, captions, placeholders |
| `--color-terracotta` | `#B5462B` | Brand primary: key CTAs, links on hover, active states |
| `--color-terracotta-dark` | `#963822` | Pressed/hover state of terracotta |
| `--color-turmeric` | `#E3A72F` | Accent: "New" badge, highlights, focus glow. **Never for text on cream.** |
| `--color-forest` | `#2F5D46` | Secondary accent: success, "In stock", weaver/story blocks |
| `--color-white` | `#FFFFFF` | Text on images and dark fills |
| `--color-glass` | `rgb(120 120 120 / 0.35)` | Translucent gray fill of the **glass "Shop Now" button** |
| `--color-glass-hover` | `rgb(90 90 90 / 0.45)` | Glass button hover |
| `--color-scrim` | `rgb(28 26 23 / 0.55)` | Bottom-up gradient over images behind text |
| `--color-danger` | `#B42318` | Errors, out of stock |

**Contrast (WCAG 2.2) — verified pairs**

| Foreground / background | Ratio | Use |
|---|---|---|
| ink on cream | 16.2 : 1 | Body text ✅ |
| stone on cream | 5.2 : 1 | Muted text ✅ AA |
| stone on sand | 4.7 : 1 | Captions on surface ✅ AA |
| terracotta on cream | 5.1 : 1 | Links, CTA text ✅ AA |
| white on terracotta | 5.4 : 1 | Primary CTA ✅ AA |
| white on forest | 7.6 : 1 | Story block ✅ AAA |
| ink on turmeric | 8.1 : 1 | "New" badge ✅ AAA |
| turmeric on cream | 2.0 : 1 | ❌ Decorative only |

> **White text on photographs** (hero, category labels, feature duo) must always sit on `--color-scrim` (a gradient) or on the glass button's blur. Art direction (§7.1) asks for a calm, low-detail area where text lands.

### 2.2 Typography

| Token | Family | Use |
|---|---|---|
| `--font-display` | **Fraunces** (variable serif, `opsz` axis, via `next/font/google`) | Headlines, section titles, product names on PDP |
| `--font-sans` | **Geist** (already loaded in `src/app/layout.tsx`) | UI, body, prices, buttons, nav |

**Type scale** (mobile → desktop, switch at `lg`)

| Style | Font | Mobile size / line height | Desktop size / line height | Weight | Tracking |
|---|---|---|---|---|---|
| `display` | display | 40 / 44 | 72 / 76 | 400 | -0.02em |
| `h1` | display | 32 / 38 | 48 / 54 | 400 | -0.015em |
| `h2` | display | 26 / 32 | 36 / 42 | 400 | -0.01em |
| `h3` | sans | 18 / 24 | 20 / 28 | 500 | 0 |
| `body-lg` | sans | 17 / 26 | 18 / 28 | 400 | 0 |
| `body` | sans | 15 / 22 | 16 / 24 | 400 | 0 |
| `small` | sans | 13 / 18 | 14 / 20 | 400 | 0 |
| `overline` | sans | 11 / 16 | 12 / 16 | 500 | 0.12em, UPPERCASE |
| `price` | sans | 15 / 22 | 16 / 24 | 500 | 0, tabular-nums |

### 2.3 Spacing

The base unit is **4px**. Use Tailwind's default spacing scale (`--spacing: 0.25rem`).

| Name | Value | Typical use |
|---|---|---|
| `xs` | 4 | Icon/label gap |
| `sm` | 8 | Inside chips, name ↔ price gap |
| `md` | 16 | Mobile page margin, card padding |
| `lg` | 24 | Tablet margin, block spacing |
| `xl` | 32 | Heading → content |
| `2xl` | 48 | **Section rhythm (mobile)**, desktop page margin |
| `3xl` | 96 | **Section rhythm (desktop)** |

Full-bleed sections (hero, categories, feature duo) **stack directly against each other with no vertical gap**. Section rhythm only applies around sections that contain a title (for example New Arrivals).

### 2.4 Layout grid & breakpoints

| Breakpoint | Token | Range | Columns | Margin | Gutter |
|---|---|---|---|---|---|
| Mobile | — | < 768 | 4 | 16 | 12 |
| Tablet | `--breakpoint-md: 48rem` | 768 – 1023 | 8 | 24 | 16 |
| Desktop | `--breakpoint-lg: 64rem` | 1024 – 1439 | 12 | 48 | 24 |
| Wide | `--breakpoint-xl: 90rem` | ≥ 1440 | 12 | auto (content max 1440) | 24 |

- **Contained** sections use the margins above and `max-width: 1440px`.
- **Full-bleed** sections span `100vw` and ignore margins entirely. Text inside them re-aligns to the grid margin.

### 2.5 Radius, elevation, motion, icons

| Token | Value | Use |
|---|---|---|
| `--radius-none` | 0 | All image cards (category, feature, product image), hero |
| `--radius-sm` | 2px | Inputs, badges |
| `--radius-md` | 4px | Primary/secondary buttons, dropdowns |
| `--radius-full` | 9999px | Glass button, color swatches, icon buttons |
| `--shadow-sm` | `0 1px 2px rgb(28 26 23 / 0.06)` | Sticky header after scroll |
| `--shadow-md` | `0 8px 24px rgb(28 26 23 / 0.10)` | Drawers, popovers, sticky Add-to-Bag bar |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | All UI transitions |
| `--duration-fast` | 150ms | Hover, color |
| `--duration-base` | 250ms | Drawers, accordions |
| `--duration-slow` | 600ms | Image zoom on hover (desktop only) |

- **Motion:** under `prefers-reduced-motion: reduce`, disable image zoom, carousel auto-scroll and parallax. Keep fades only.
- **Icons:** 24px line icons, 1.5px stroke, round caps (for example Lucide). Icon color is `currentColor`.

### 2.6 `@theme` snippet (for implementation)

```css
@import "tailwindcss";

@theme {
  --color-cream: #FAF7F2;
  --color-sand: #EFEBE5;
  --color-line: #E2DDD5;
  --color-ink: #1C1A17;
  --color-stone: #6E675F;
  --color-terracotta: #B5462B;
  --color-terracotta-dark: #963822;
  --color-turmeric: #E3A72F;
  --color-forest: #2F5D46;
  --color-glass: rgb(120 120 120 / 0.35);
  --color-glass-hover: rgb(90 90 90 / 0.45);
  --color-scrim: rgb(28 26 23 / 0.55);
  --color-danger: #B42318;

  --font-display: var(--font-fraunces), Georgia, serif;
  --font-sans: var(--font-geist-sans), system-ui, sans-serif;

  --breakpoint-md: 48rem;
  --breakpoint-lg: 64rem;
  --breakpoint-xl: 90rem;

  --radius-sm: 2px;
  --radius-md: 4px;

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
```

---

## 3. Component library

All sizes are listed as mobile / desktop.

### 3.1 Navbar
- **Anatomy:** `[menu] [logo] [search] [bag]` on mobile. `[logo] [nav links] [search] [account] [bag]` on desktop.
- **Height:** 56 / 72.
- **Variants:** `transparent` (over hero: white icons and logo) and `solid` (cream background, ink icons, `--shadow-sm`).
- **Behavior:** starts `transparent` if the first block is a hero and `header.transparentOverHero = true`. Switches to `solid` after scrolling past 80% of the hero height (250ms fade). Sticky by default.
- **Bag icon** shows a count badge: an 16px terracotta circle with white 10px text, hidden at 0.

### 3.2 IconButton
- 44×44 hit area (24px icon). Hover shows a `sand` circle background on solid variants and `white/15` on transparent variants. Focus shows a 2px turmeric ring with a 2px offset.

### 3.3 Button

| Variant | Fill | Text | Border | Radius | Use |
|---|---|---|---|---|---|
| `primary` | ink | white | — | md | Add to Bag, Checkout |
| `accent` | terracotta | white | — | md | Hero CTA |
| `secondary` | transparent | ink | 1px ink | md | View all, secondary actions |
| `ghost` | transparent | ink, underline on hover | — | — | Inline links |
| **`glass`** | `--color-glass` + `backdrop-filter: blur(12px) saturate(140%)` | white | 1px `white/25` | full | **"Shop Now" on feature cards** |

- **Sizes:** `md` = 44px tall, 20px horizontal padding, `body` 500. `lg` = 52px tall, 28px horizontal padding.
- **States:** hover (darken / `--color-glass-hover`), active (scale 0.98), focus (turmeric ring), disabled (40% opacity, no pointer), loading (spinner replaces label, width locked).
- **Glass fallback:** where `backdrop-filter` isn't supported, use a solid `rgb(60 60 60 / 0.55)` fill.

### 3.4 CategoryCard
- Full-bleed image (`object-cover`, focal point from settings), aspect **3:4**, radius 0.
- **Label at bottom-left**: 16px / 24px inset, `h2` display font, white, over a bottom 40% gradient `transparent → --color-scrim`. An optional overline above it (for example "12 styles").
- The whole card is the link. On desktop hover the image scales to 1.04 (600ms) and an arrow → slides in next to the label.

### 3.5 ProductCard
```
┌──────────────────────┐
│                      │  ← image area, bg --color-sand, aspect 4:5
│      [bag photo]     │    product photographed on gray, object-contain, 8% padding
│                      │    optional badge top-left ("New")
└──────────────────────┘
 Bunga Tote        Rp 1.250.000   ← row: justify-between, outside the image
 Terracotta · 3 colors            ← optional meta line (stone, small)
```
- The image sits on `--color-sand` and **text sits outside the image**. Below the image is a single row `display: flex; justify-content: space-between; align-items: baseline;` with the **name on the left** (`body` 500, ink, 1 line, ellipsis) and the **price on the right** (`price`, ink, no wrap). 12px gap between image and row.
- **Hover (desktop):** swaps to the second image (lifestyle shot) with a 250ms crossfade.
- **States:** sale (current price terracotta, old price stone with strikethrough), sold out (stone "Sold out" overline, image at 60% opacity), loading (sand skeleton).

### 3.6 FeatureCard
- Full-bleed image, radius 0. Text is **centered both horizontally and vertically**: title (`display` style, white), then 20px gap, then a `glass` button "Shop Now".
- Uses a radial scrim (`--color-scrim` at 0 → 35% from the center) for legibility. Strength is controlled by settings.

### 3.7 Carousel
- Native horizontal scroll with `scroll-snap-type: x mandatory` and `scroll-padding` equal to the page margin. Scrollbar hidden.
- **Mobile:** about 1.3 cards visible (peek), swipe only.
- **Desktop:** N cards visible (configurable, default 4). Prev/next round IconButtons (40px, `secondary` style) sit in the section header row and are **hidden when `items ≤ visible`**. Buttons are disabled at the ends.
- **Keyboard:** arrow keys scroll one card when focused. Each card has `role="group"` with `aria-roledescription="slide"` and an "x of n" label.

### 3.8 Smaller components

| Component | Spec |
|---|---|
| **Price** | Locale-formatted from global settings (default `id-ID`, `IDR`, "Rp 1.250.000"). Tabular numbers. |
| **ColorSwatch** | 32px circle (44px hit area). Selected: 2px ink ring with a 2px offset. Sold out: diagonal stone strike. The color name appears next to the "Color:" label. |
| **QuantityStepper** | 44px tall, `− 1 +`, 1px line border, radius md, min 1, max = stock. |
| **Accordion** | Full-width rows with 1px line dividers. Title in `h3`, + / − icon, 250ms height animation. `<button aria-expanded>`. |
| **Breadcrumb** | `small`, stone, `/` separators, current page in ink. Desktop only on PDP. |
| **Badge** | 2px radius, `overline` style, 4×8 padding. `new` = ink on turmeric, `low-stock` = white on terracotta, `sold-out` = white on stone. |
| **StickyAddToBag** | Mobile PDP only. Bottom-fixed bar, cream background, `--shadow-md`, safe-area padding. Contains price and a full-width `primary` "Add to Bag". Appears once the inline button scrolls out of view. |
| **Toast** | Bottom-center (mobile) / top-right (desktop). Ink background, white text, 4s, includes a "View bag" link. |

---

## 4. Landing page

The default page order is shown below. Order, visibility and variants are all controlled by `pages.home.sections[]` (§6).

```
Header / Navbar        (overlays hero)
Hero                   full-bleed
Categories             full-bleed, no title, 4 cards
New Arrivals           contained, title + carousel
Feature Duo            full-bleed, 2 cards, no gap
Footer                 (placeholder, out of scope)
```

### 4.1 Header / Navbar · settings: `global.header`

**Purpose:** brand presence, navigation, and access to search and the bag.

**Mobile (< 1024)**
```
┌────────────────────────────────────┐
│ ☰            SERAYA          ⌕  👜 │  56px, transparent over hero
└────────────────────────────────────┘
```
- Menu on the left. Logo (wordmark, 22px tall) centered. Search and bag on the right.
- ☰ opens a **left drawer** (85vw, cream). It contains nav links in `h2` display font, a divider, Account, and Our Weavers. Close button top-right. Backdrop is `ink/40`. Focus is trapped inside the drawer.
- Search opens a full-screen overlay with an autofocused input and "Popular" chips.

**Desktop (≥ 1024)**
```
┌──────────────────────────────────────────────────────────────────────┐
│ SERAYA        Shop   Small Bags   Large Bags   Our Weavers   Journal     ⌕  👤  👜 │  72px
└──────────────────────────────────────────────────────────────────────┘
```
- Logo left (26px tall), links centered (`body` 500, 32px gap), icons right. Content uses grid margins (48px).
- Link hover shows a 1px underline that grows from the left (150ms). The active page has a permanent underline.
- **Transparent → solid** on scroll, as in §3.1.

### 4.2 Hero · settings: `home.hero`

**Purpose:** set the mood and bring the brand promise across in one image.

**Mobile**
- Full-bleed, height **88svh** (min 560px). Uses the mobile image (portrait 4:5 to 9:16) with its own focal point.
- Text block anchored **bottom-left** with a 16px inset and 48px bottom padding, over the bottom gradient scrim:
  - overline: "Handwoven in Borneo" (white/80)
  - `display`: "Carry the forest with you." (white, max 2–3 lines)
  - `body-lg`: one sentence (white/85, max 2 lines)
  - `accent` button `lg`: "Shop New Arrivals" (full-width on mobile)

**Desktop**
- Full-bleed, height **90vh** (min 640, max 960). Uses the desktop image (landscape 16:9 or 3:2).
- Text block **left-aligned in columns 1–6**, vertically at the bottom third (configurable: bottom-left / center-left / center). CTA auto width.
- Optional: a short muted looping video (`autoplay muted playsinline loop`) with a poster image. Under reduced motion, only the poster shows.

**Art direction:** warm daylight, a model mid-stride in a lush green or riverside setting, the bag clearly visible. Leave calm negative space where the text lands.

### 4.3 Categories · settings: `home.categories`

**Purpose:** a fast visual entry into the catalogue. **No section title.**

**Mobile**
```
┌─────────────────┬─────────────────┐
│                 │                 │
│                 │                 │
│ Tote            │ Sling           │   2 × 2 grid
├─────────────────┼─────────────────┤   width: 100vw, margin-x: 0, gap: 0
│                 │                 │   each card aspect 3:4
│                 │                 │
│ Backpack        │ Clutch          │
└─────────────────┴─────────────────┘
```

**Desktop**
```
┌──────────┬──────────┬──────────┬──────────┐
│          │          │          │          │
│          │          │          │          │   1 × 4 row, full-bleed
│          │          │          │          │   no horizontal margin, gap 0
│ Tote     │ Sling    │ Backpack │ Clutch   │   aspect 3:4
└──────────┴──────────┴──────────┴──────────┘
```
- 4 CategoryCards (§3.4) with the **label at the bottom-left**. Inset 16px on mobile, 32px on desktop. Label in `h2`.
- The section spans the full viewport width (`w-screen`, no `px`). Gap defaults to 0 (settings allow 0–4px).
- Sits directly under the hero with no top spacing.

### 4.4 New Arrivals · settings: `home.newArrivals`

**Purpose:** show the latest drops and drive clicks into PDPs.

**Mobile**
```
  Discover New Arrivals              View all →
  ┌───────────────────────┐ ┌──────────
  │                       │ │
  │      [bag on gray]    │ │   ← next card peeks (~30%)
  │                       │ │
  └───────────────────────┘ └──────────
  Bunga Tote   Rp 1.250.000  Kelirai…
```
- Contained: 48px vertical padding, 16px side margin. The carousel track **bleeds to the right edge** so the next card peeks.
- Header row: title "Discover New Arrivals" (`h2` display) on the left, "View all →" (`ghost`) on the right. 24px gap to the carousel.
- 4 ProductCards (§3.5). Card width is about 75vw with a 12px gap and scroll-snap to start.

**Desktop**
```
  Discover New Arrivals                                   View all   ‹  ›
  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │  [bag]   │  │  [bag]   │  │  [bag]   │  │  [bag]   │   gray (sand) image bg, 4:5
  └──────────┘  └──────────┘  └──────────┘  └──────────┘
  Bunga Tote  Rp1.250.000   Kelirai Sling  Rp890.000 ...  name ←→ price (justify-between)
```
- 96px vertical padding, grid margins, max width 1440.
- 4 cards visible (each spans 3 of 12 columns, 24px gutter). The ‹ › arrows only show when more than 4 products are configured.
- The title can be centered instead of left-aligned (setting `headerAlign`).

### 4.5 Feature Duo — Small Bag / Large Bag · settings: `home.featureDuo`

**Purpose:** a size-based shopping path told through lifestyle images. Two cards with **no margin and no gap**.

**Mobile**
```
┌───────────────────────────────────┐
│                                   │
│           Small Bag               │  card 1 — full-bleed, aspect 4:5
│        ( Shop Now )  ← glass      │
│                                   │
├───────────────────────────────────┤  no gap
│                                   │
│           Large Bag               │  card 2 — full-bleed, aspect 4:5
│        ( Shop Now )               │
│                                   │
└───────────────────────────────────┘
```

**Desktop**
```
┌─────────────────────────┬─────────────────────────┐
│                         │                         │
│        Small Bag        │        Large Bag        │  50 / 50, full-bleed
│      ( Shop Now )       │      ( Shop Now )       │  aspect 4:5 (max-height 900px; option 1:1)
│                         │                         │
└─────────────────────────┴─────────────────────────┘
```
- FeatureCard (§3.6). Text is **centered** in `display` style, white. The **"Shop Now" button is `glass`**: translucent gray, backdrop blur, white label, pill shape.
- Desktop hover: the image scales to 1.03 and the glass button fill darkens to `--color-glass-hover`.

**Art direction (required shots)**

| Card | Text | Shot |
|---|---|---|
| 1 | **Small Bag** | The small bag placed **between a person's two feet**, shot **from the front and above** (looking down). The ground is **green grass**. Feet in simple neutral sandals or barefoot, cropped at mid-calf. The bag sits upright and centered. |
| 2 | **Large Bag** | The large bag **lying flat on a shrub/bush**, shot **from directly above** (flat lay). Dense green leaves fill the frame and the bag sits slightly off-center with leaves overlapping its edges. |

Both shots: natural soft daylight, no harsh shadows, and the center of the frame calm enough for the white title and glass button.

### 4.6 Footer (placeholder)
Out of scope for this version. Use a minimal ink footer with logo, three link columns, a newsletter input and © text until it is designed.

---

## 5. Product detail page

Route: `/products/[slug]`. Content comes from the **Products collection**. Layout and module visibility come from `pages.product` settings.

### 5.1 Mobile

```
┌─────────────────────────────┐
│ ☰        SERAYA       ⌕  👜 │  solid header
├─────────────────────────────┤
│                             │
│      [ gallery 4:5 ]        │  swipe, bg sand, edge-to-edge
│                             │
│          • ○ ○ ○            │  dots
├─────────────────────────────┤
│ NEW                          │  badge
│ Bunga Tote                   │  h1 display
│ Rp 1.250.000                 │  price
│ Woven by Ibu Rinda · Sungai  │  small, links to weaver block
│ Utik community               │
│                              │
│ Color: Terracotta            │
│ ● ● ●                        │  swatches
│                              │
│ [ − 1 + ]                    │
│ [      Add to Bag       ]    │  primary lg, full width
│ ✓ In stock · ships in 2 days │  forest, small
├─────────────────────────────┤
│ Description               +  │
│ The Weave & Weaver        +  │  accordions
│ Materials & Dimensions    +  │
│ Care                      +  │
│ Shipping & Returns        +  │
├─────────────────────────────┤
│ [ Meet the Weaver block ]    │  forest bg, portrait + quote
├─────────────────────────────┤
│ You may also like      →     │  ProductCard carousel (reuse §4.4)
└─────────────────────────────┘
│ Rp 1.250.000 [Add to Bag]   │  StickyAddToBag (when inline button off-screen)
```
- Tapping the gallery opens a full-screen zoom viewer (pinch to zoom, swipe, close ✕).
- Variant selection updates the gallery to that color's images and updates the URL (`?color=terracotta`).

### 5.2 Desktop

```
 Home / Small Bags / Bunga Tote
┌──────────────────────────────────────────┬────────────────────────────┐
│                                          │ NEW                        │
│                                          │ Bunga Tote                 │  sticky panel
│        [ image 1 — 4:5, sand bg ]        │ Rp 1.250.000               │  top: 72 + 32
│                                          │ Woven by Ibu Rinda …       │
├──────────────────────────────────────────┤                            │
│        [ image 2 ]                       │ Short description (3 lines)│
├──────────────────────────────────────────┤ Color: Terracotta  ● ● ●   │
│        [ image 3 ]                       │ [−1+] [   Add to Bag    ]  │
│                                          │ ✓ In stock                 │
│   cols 1–7                               │ Accordions …               │
│                                          │   cols 8–12                │
└──────────────────────────────────────────┴────────────────────────────┘
 [ Meet the Weaver — full-bleed forest band, portrait left, story right ]
 You may also like                                              ‹  ›
 [card] [card] [card] [card]
```
- **Gallery layout** (setting `galleryLayout`):
  - `stacked` (default): all images stacked vertically in cols 1–7, 8px gap.
  - `thumbnails`: one main image plus a vertical thumbnail rail on the left.
- The **info panel** (cols 8–12, 24px left gutter) is `position: sticky` and scrolls with the gallery until the gallery ends.
- Image hover shows a zoom cursor. Clicking opens the lightbox.

### 5.3 Content modules

| Module | Content | Configurable |
|---|---|---|
| Badges | New / Low stock / Sold out (automatic from data) | Show/hide |
| Weaver credit line | Weaver name and community (from product data) | Show/hide |
| Accordions | Description, The Weave & Weaver, Materials & Dimensions, Care, Shipping & Returns | Enable and reorder each one. Shipping & Returns and Care texts are **global** (edited once in settings). |
| Meet the Weaver | Portrait, name, community, quote, "Read their story" link | Show/hide, background (forest / sand) |
| You may also like | 4–8 products | Source: same category / manual / new arrivals |

### 5.4 States

| State | Behavior |
|---|---|
| No color selected (multi-variant) | "Add to Bag" disabled, helper text "Select a color" |
| Low stock (≤ threshold, default 3) | Terracotta "Only 2 left" under the button |
| Out of stock | Button becomes `secondary` "Notify me". Swatch shows a strike. |
| Adding | Button loading spinner, width locked |
| Added | Toast "Added to bag · View bag", bag badge animates (+1) |
| Image loading | Sand skeleton at the correct aspect ratio |

---

## 6. Master Setting (CMS admin)

The Master Setting is an **admin dashboard at `/admin/settings`** where non-developers control the content, layout variant, order and visibility of **every section** in §4–§5. The website renders only from these settings plus the Products collection.

### 6.1 Data model

```
SiteSettings
├─ global
│  ├─ brand        (name, logo, favicon, locale, currency)
│  ├─ theme        (limited token overrides — palette-restricted)
│  ├─ header       (→ 4.1)
│  ├─ footer       (placeholder)
│  ├─ seo          (default title, description, OG image)
│  └─ policies     (shippingReturns, care — reused on PDP)
├─ pages.home
│  └─ sections[]   ordered blocks: hero | categories | newArrivals | featureDuo
└─ pages.product   (→ §5 layout & modules)

Products (separate collection — not part of settings)
└─ id, slug, name, price, compareAtPrice, category, variants[], images[],
   description, materials, dimensions, weaverId, stock, createdAt
```

Every home section is a **block** with a shared envelope:

```ts
interface Block<TType extends string, TContent, TStyle> {
  id: string;              // stable, e.g. "home-hero"
  type: TType;             // decides which component renders
  enabled: boolean;        // show / hide
  order: number;           // position on the page (drag & drop in admin)
  variant: string;         // layout variant name, per type
  content: TContent;       // copy, media, links, product selection
  style: TStyle;           // spacing, ratios, overlay, alignment
}
```

Shared field types:

```ts
type ImageField = {
  src: string;                    // uploaded asset URL
  alt: string;                    // required, ≤ 125 chars
  focalPoint: { x: number; y: number }; // 0–1, drives object-position
  mobile?: Omit<ImageField, "mobile">;  // optional mobile override
};

type LinkField = { label: string; href: string; newTab?: boolean };

type Responsive<T> = { mobile: T; desktop: T };
```

### 6.2 Block schemas

#### `global.header` → §4.1
```ts
interface HeaderSettings {
  logo: { light: ImageField; dark: ImageField };  // light = on hero, dark = on cream
  navLinks: LinkField[];                          // 1–6 items
  showSearch: boolean;                            // default true
  showAccount: boolean;                           // default true (desktop)
  sticky: boolean;                                // default true
  transparentOverHero: boolean;                   // default true
}
```

#### `hero` → §4.2
```ts
type HeroBlock = Block<"hero", {
  media: { type: "image"; image: ImageField }
       | { type: "video"; src: string; poster: ImageField };
  overline?: string;            // ≤ 40 chars
  headline: string;             // ≤ 60 chars, required
  subcopy?: string;             // ≤ 140 chars
  cta?: LinkField;              // label ≤ 24 chars
}, {
  height: Responsive<"70" | "80" | "88" | "90" | "100">;  // vh / svh, default 88 / 90
  textPosition: Responsive<"bottom-left" | "center-left" | "center">;
  overlayOpacity: number;       // 0–0.8, default 0.55
  textColor: "white" | "ink";   // default white
}>;
// variants: "full-bleed" (default) | "split" (image right, text panel left on desktop)
```

#### `categories` → §4.3
```ts
type CategoriesBlock = Block<"categories", {
  items: Array<{                // min 2, max 4 (spec default 4)
    image: ImageField;          // 3:4 recommended, ≥ 1200px tall
    label: string;              // ≤ 20 chars
    overline?: string;          // ≤ 24 chars, e.g. "12 styles"
    link: string;               // category URL
  }>;
}, {
  columns: Responsive<1 | 2 | 4>;    // default { mobile: 2, desktop: 4 }
  gap: 0 | 2 | 4;                    // px, default 0
  aspectRatio: "3:4" | "4:5" | "1:1"; // default 3:4
  labelPosition: "bottom-left" | "bottom-center"; // default bottom-left
  fullBleed: boolean;                // default true (no horizontal margin)
}>;
// no title field by design
```

#### `newArrivals` → §4.4
```ts
type NewArrivalsBlock = Block<"newArrivals", {
  title: string;                       // default "Discover New Arrivals", ≤ 40 chars
  viewAll?: LinkField;                 // default { label: "View all", href: "/shop?sort=new" }
  source: "latest" | "manual" | "collection";
  productIds?: string[];               // when source = manual (ordered)
  collectionId?: string;               // when source = collection
  maxItems: number;                    // 4–12, default 4
}, {
  visibleDesktop: 3 | 4 | 5;           // default 4
  peekMobile: boolean;                 // default true (~1.3 cards)
  showArrows: "auto" | "always" | "never"; // auto = only when items > visible
  headerAlign: "left" | "center";      // default left
  showBadges: boolean;                 // default true
  hoverSecondImage: boolean;           // default true
}>;
// variants: "carousel" (default) | "grid" (2 × 2 mobile, 4 × 1 desktop, no scroll)
```

#### `featureDuo` → §4.5
```ts
type FeatureDuoBlock = Block<"featureDuo", {
  cards: [FeatureCard, FeatureCard];   // exactly 2
}, {
  aspectRatio: Responsive<"4:5" | "1:1" | "3:4">; // default { mobile: "4:5", desktop: "4:5" }
  gap: 0 | 2 | 4;                      // default 0
  stackOnMobile: boolean;              // default true
  overlayOpacity: number;              // 0–0.6, default 0.35
}>;

interface FeatureCard {
  image: ImageField;
  title: string;                       // ≤ 24 chars, e.g. "Small Bag"
  cta: LinkField;                      // default label "Shop Now"
  buttonStyle: "glass" | "primary" | "secondary"; // default glass
  textColor: "white" | "ink";          // default white
}
```

#### `pages.product` → §5
```ts
interface ProductPageSettings {
  galleryLayout: "stacked" | "thumbnails";   // desktop, default stacked
  mobileGallery: "swipe-dots" | "swipe-thumbs";
  stickyAddToBag: boolean;                   // mobile, default true
  showBreadcrumb: boolean;                   // default true
  showWeaverCredit: boolean;                 // default true
  lowStockThreshold: number;                 // default 3
  accordions: Array<{
    key: "description" | "weave" | "materials" | "care" | "shipping";
    label: string;
    enabled: boolean;
  }>;                                        // array order = render order
  weaverBlock: { enabled: boolean; background: "forest" | "sand" };
  related: {
    enabled: boolean;
    title: string;                           // default "You may also like"
    source: "same-category" | "manual" | "new-arrivals";
    maxItems: number;                        // 4–8
  };
}
```

#### `global.theme`
Limited overrides only, so the brand can't drift:
```ts
interface ThemeSettings {
  primary: "terracotta" | "forest" | "ink";   // which token drives accent CTAs
  badgeNew: "turmeric" | "terracotta";
  displayFont: "fraunces" | "cormorant";      // curated choices only
}
```

### 6.3 Section ↔ settings mapping

| Website section | Settings key | Editable content | Layout / style controls | Variants |
|---|---|---|---|---|
| Header / Navbar | `global.header` | Logos, nav links | Sticky, transparent over hero, icons shown | — |
| Hero | `pages.home.sections[type=hero]` | Image/video (+ mobile), overline, headline, subcopy, CTA | Height, text position, overlay, text color | `full-bleed`, `split` |
| Categories | `…[type=categories]` | 2–4 items: image, label, overline, link | Columns, gap, aspect ratio, label position, full-bleed | — |
| New Arrivals | `…[type=newArrivals]` | Title, view-all link, product source / picks, max items | Visible count, peek, arrows, header align, badges, hover image | `carousel`, `grid` |
| Feature Duo | `…[type=featureDuo]` | 2 cards: image, title, CTA, button style | Aspect ratio, gap, stack on mobile, overlay | — |
| PDP layout | `pages.product` | Accordion labels, related title | Gallery layout, sticky bar, breadcrumb, modules on/off & order | — |
| PDP policies | `global.policies` | Shipping & Returns, Care (rich text) | — | — |
| Brand / SEO | `global.brand`, `global.seo` | Name, logo, favicon, locale, currency, meta | — | — |
| Theme | `global.theme` | — | Accent token, badge color, display font | — |
| Products | **Products collection** (separate admin) | Name, price, images, variants, stock, weaver | — | — |

### 6.4 Admin UI

**Desktop layout (`/admin/settings`)**
```
┌──────────────┬───────────────────────────────┬───────────────────────────────┐
│ SERAYA Admin │  Home Page › Hero             │  Preview   [📱 Mobile|🖥 Desktop] │
│              │                               │  ┌─────────────────────────┐  │
│ ◉ Global     │  ● Enabled                    │  │                         │  │
│ ○ Theme      │  Variant  [ Full-bleed   ▾ ]  │  │   live iframe of the    │  │
│ ○ Navigation │                               │  │   page with draft data  │  │
│ ● Home Page  │  CONTENT                      │  │   selected section is   │  │
│   ⠿ Hero   👁│  Desktop image [ upload ]     │  │   outlined in turmeric  │  │
│   ⠿ Categ. 👁│    focal point ⊕              │  │                         │  │
│   ⠿ New Ar.👁│  Mobile image  [ upload ]     │  │                         │  │
│   ⠿ Feature👁│  Headline      [__________]   │  │                         │  │
│   + Add      │  Subcopy       [__________]   │  └─────────────────────────┘  │
│ ○ Product Pg │  CTA label/url [____][____]   │                               │
│ ○ Policies   │  STYLE                        │                               │
│ ○ SEO        │  Height  ○70 ○80 ●88 ○90 ○100  │                               │
│              │  Overlay ━━━━●━━━ 0.55        │                               │
├──────────────┴───────────────────────────────┴───────────────────────────────┤
│ Draft · unsaved changes      Last published 25 Dec 2026, 18:40   [Discard] [Save draft] [Publish] │
└──────────────────────────────────────────────────────────────────────────────┘
```
- **Left sidebar (240px):** groups are Global, Theme, Navigation, Home Page, Product Page, Policies, SEO. Under Home Page, the **section list** is drag-to-reorder (⠿ handle, keyboard: space to grab, arrows to move) with an 👁 show/hide toggle per section. "+ Add" can add a block type (single instance per type in v1).
- **Center form (min 480px):** grouped into `CONTENT` and `STYLE`, with a variant selector at the top. Inline validation with character counters.
- **Right preview (flex):** an iframe of the real page in **draft mode** with a mobile (390px) / desktop (1440px, scaled) toggle. Clicking a section in the preview selects its form. Edits update the preview within 300ms (debounced).
- **Bottom action bar:** status (Draft / Published / Unsaved), last-published timestamp, Discard, Save draft, Publish. A confirm dialog before publishing summarises the changed sections. A version history drawer allows reverting to any of the last 20 publishes.

**Field controls**

| Field type | Control |
|---|---|
| Short text | Input with a character counter (turns terracotta when over the limit) |
| Rich text | Minimal editor: bold, italic, link, list |
| Image | Drop zone → thumbnail, alt text input (required), **focal point picker** (click on image), "Use different image on mobile" toggle, recommended-ratio hint |
| Link | Label + URL, with internal page/category/product autocomplete |
| Select / segmented | For variants, positions, ratios, columns |
| Slider | Overlay opacity, with numeric readout |
| Toggle | Booleans |
| Color | **Palette-restricted swatches only** (no free hex) |
| Product picker | Searchable modal with thumbnails and drag order. Shows stock status. |

**States**
- **Empty:** a new block shows sensible defaults (from §6.5), never a blank section.
- **Validation:** Publish is blocked while required fields are missing (alt text, headline, labels). Errors are listed in the action bar and each one jumps to its field.
- **Error:** a failed save shows a toast with Retry. The draft is kept in local storage.
- **Permissions:** `editor` can save drafts, `admin` can publish (auth is out of scope, see §8).

**Admin on mobile:** a single column. Section list → form (full screen) → a "Preview" button opens the preview as a sheet. Drag-reorder is replaced by ↑ ↓ buttons.

### 6.5 Default settings (seed JSON)

```json
{
  "global": {
    "brand": { "name": "Seraya", "locale": "id-ID", "currency": "IDR" },
    "header": {
      "navLinks": [
        { "label": "Shop", "href": "/shop" },
        { "label": "Small Bags", "href": "/shop/small-bags" },
        { "label": "Large Bags", "href": "/shop/large-bags" },
        { "label": "Our Weavers", "href": "/weavers" },
        { "label": "Journal", "href": "/journal" }
      ],
      "showSearch": true,
      "showAccount": true,
      "sticky": true,
      "transparentOverHero": true
    },
    "theme": { "primary": "terracotta", "badgeNew": "turmeric", "displayFont": "fraunces" }
  },
  "pages": {
    "home": {
      "sections": [
        {
          "id": "home-hero", "type": "hero", "enabled": true, "order": 1, "variant": "full-bleed",
          "content": {
            "media": { "type": "image", "image": { "src": "/images/hero.jpg", "alt": "Woman walking along a riverbank carrying a terracotta woven tote", "focalPoint": { "x": 0.5, "y": 0.6 } } },
            "overline": "Handwoven in Borneo",
            "headline": "Carry the forest with you.",
            "subcopy": "Modern bags woven by hand by Indigenous communities of the Borneo interior.",
            "cta": { "label": "Shop New Arrivals", "href": "/shop?sort=new" }
          },
          "style": { "height": { "mobile": "88", "desktop": "90" }, "textPosition": { "mobile": "bottom-left", "desktop": "bottom-left" }, "overlayOpacity": 0.55, "textColor": "white" }
        },
        {
          "id": "home-categories", "type": "categories", "enabled": true, "order": 2, "variant": "default",
          "content": {
            "items": [
              { "label": "Tote", "link": "/shop/tote", "image": { "src": "/images/cat-tote.jpg", "alt": "Woven tote bag", "focalPoint": { "x": 0.5, "y": 0.5 } } },
              { "label": "Sling", "link": "/shop/sling", "image": { "src": "/images/cat-sling.jpg", "alt": "Woven sling bag", "focalPoint": { "x": 0.5, "y": 0.5 } } },
              { "label": "Backpack", "link": "/shop/backpack", "image": { "src": "/images/cat-backpack.jpg", "alt": "Woven backpack", "focalPoint": { "x": 0.5, "y": 0.5 } } },
              { "label": "Clutch", "link": "/shop/clutch", "image": { "src": "/images/cat-clutch.jpg", "alt": "Woven clutch", "focalPoint": { "x": 0.5, "y": 0.5 } } }
            ]
          },
          "style": { "columns": { "mobile": 2, "desktop": 4 }, "gap": 0, "aspectRatio": "3:4", "labelPosition": "bottom-left", "fullBleed": true }
        },
        {
          "id": "home-new-arrivals", "type": "newArrivals", "enabled": true, "order": 3, "variant": "carousel",
          "content": { "title": "Discover New Arrivals", "viewAll": { "label": "View all", "href": "/shop?sort=new" }, "source": "latest", "maxItems": 4 },
          "style": { "visibleDesktop": 4, "peekMobile": true, "showArrows": "auto", "headerAlign": "left", "showBadges": true, "hoverSecondImage": true }
        },
        {
          "id": "home-feature-duo", "type": "featureDuo", "enabled": true, "order": 4, "variant": "default",
          "content": {
            "cards": [
              { "title": "Small Bag", "cta": { "label": "Shop Now", "href": "/shop/small-bags" }, "buttonStyle": "glass", "textColor": "white",
                "image": { "src": "/images/feature-small.jpg", "alt": "Small woven bag standing between two feet on green grass, seen from above", "focalPoint": { "x": 0.5, "y": 0.55 } } },
              { "title": "Large Bag", "cta": { "label": "Shop Now", "href": "/shop/large-bags" }, "buttonStyle": "glass", "textColor": "white",
                "image": { "src": "/images/feature-large.jpg", "alt": "Large woven bag lying on a green shrub, seen from directly above", "focalPoint": { "x": 0.5, "y": 0.5 } } }
            ]
          },
          "style": { "aspectRatio": { "mobile": "4:5", "desktop": "4:5" }, "gap": 0, "stackOnMobile": true, "overlayOpacity": 0.35 }
        }
      ]
    },
    "product": {
      "galleryLayout": "stacked",
      "mobileGallery": "swipe-dots",
      "stickyAddToBag": true,
      "showBreadcrumb": true,
      "showWeaverCredit": true,
      "lowStockThreshold": 3,
      "accordions": [
        { "key": "description", "label": "Description", "enabled": true },
        { "key": "weave", "label": "The Weave & Weaver", "enabled": true },
        { "key": "materials", "label": "Materials & Dimensions", "enabled": true },
        { "key": "care", "label": "Care", "enabled": true },
        { "key": "shipping", "label": "Shipping & Returns", "enabled": true }
      ],
      "weaverBlock": { "enabled": true, "background": "forest" },
      "related": { "enabled": true, "title": "You may also like", "source": "same-category", "maxItems": 4 }
    }
  }
}
```

### 6.6 Rendering contract (for implementation)
- The home page maps `sections.filter(s => s.enabled).sort(byOrder)` to a **block registry** `{ hero: Hero, categories: Categories, newArrivals: NewArrivals, featureDuo: FeatureDuo }`. Unknown types are skipped and logged.
- Settings are validated with a schema (for example Zod) both when saving in the admin and when reading on the site. Invalid blocks fall back to the defaults in §6.5.
- Published settings are cached and revalidated on Publish (on-demand revalidation). Draft mode is used only by the admin preview.

---

## 7. Imagery, content & accessibility

### 7.1 Photography
- **Light:** natural, soft daylight with a warm grade (slight golden tone). No hard flash.
- **Catalogue / product cards:** the bag alone on a **seamless warm gray (`#EFEBE5`) backdrop**, front three-quarter view, consistent camera height, soft floor shadow, exported at 4:5, 2000px tall, centered with about 8% padding. A second image is a lifestyle shot for hover.
- **Lifestyle (hero, categories, feature duo):** real outdoor settings in green or near water. Keep a calm area for text. Supply both landscape (desktop) and portrait (mobile) crops, or set a focal point.
- **Weavers:** photographed with consent, in their own setting, named in captions. Never staged as "props".
- **Formats:** serve AVIF/WebP via `next/image` with `sizes`. Hero is `priority`. Everything below the fold is lazy.

### 7.2 Copy
- Product names come from the motif or place (for example "Bunga Tote", "Kelirai Sling"). Each product shows its weaver credit.
- CTAs are short and verb-first: "Shop Now", "Add to Bag", "Read their story".
- Prices always show their currency and use locale formatting.

### 7.3 Accessibility checklist
- Text contrast meets AA at minimum (§2.1). Text on images always sits on a scrim or glass.
- All interactive elements have a **44 × 44** minimum target and a visible **2px turmeric focus ring with a 2px offset**.
- Every image field requires alt text in the CMS. Decorative images use `alt=""`.
- Carousels are keyboard-operable, announce "x of n", and never auto-advance by default.
- The drawer and modals trap focus and close on `Esc`. Focus returns to the trigger.
- `prefers-reduced-motion` turns off zoom and video autoplay.
- Semantic landmarks: `header`, `nav`, `main`, `footer`. One `h1` per page (the hero headline on home, the product name on PDP).

---

## 8. Out of scope & next steps

**Out of scope for v0.1:** cart and checkout flows, the footer design, product/collection listing pages, the weaver story pages, admin authentication and roles, the storage backend (JSON file vs. database vs. headless CMS), and asset hosting.

**Suggested implementation order**
1. Tokens: add the §2.6 `@theme` to `globals.css` and load Fraunces in `layout.tsx`.
2. Settings types, Zod schemas and the §6.5 seed JSON.
3. Base components (§3).
4. Home blocks and block registry (§4, §6.6).
5. PDP (§5) with mock Products data.
6. `/admin/settings` with live preview and draft/publish (§6.4).
