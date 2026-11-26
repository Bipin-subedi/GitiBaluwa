# Construction Platform — Design Plan
## Concept: **"IRON FOREST"**

> *"As enduring as old-growth timber. As refined as aged copper. Built to last."*

---

## Visual Mockups

````carousel
![Homepage — IRON FOREST concept](C:\Users\subed\.gemini\antigravity-ide\brain\abec748a-596c-4289-8e66-ab40b5a30a45\forest_copper_homepage_1785816330272.png)
<!-- slide -->
![Component Design Sheet — Cards, Buttons, Badges](C:\Users\subed\.gemini\antigravity-ide\brain\abec748a-596c-4289-8e66-ab40b5a30a45\forest_copper_components_1785816361302.png)
````

---

## Design Philosophy

The design draws from the **organic-industrial world** — the deep green of construction site vegetation meeting aged copper piping, weathered brass fittings, and dark moss-covered concrete. This is not "green for nature" — it's the green of **site moss, patina, and earth** meeting the **copper of pipes, fixtures, and heavy fittings**.

The feel is: **Dark. Earthy. Premium. Precise.** A platform that feels trustworthy, rooted, and built for professionals who work with their hands.

**Influences (non-digital)**:
- Aged copper plumbing and metalwork
- Dark moss on concrete construction sites
- Victorian-era engineering drawings (sepia + dark green)
- Material safety data sheets — spec panel aesthetic
- Old-growth timber and iron architecture

---

## Core Design Concept

```
┌─────────────────────────────────────────────────────────┐
│  DARK FOREST BASE  (#080F09 — near black, green tint)   │
│  ┌────────────────┐  ┌────────────────────────────────┐ │
│  │ COPPER ACCENT  │  │  BOLD EDITORIAL TYPE           │ │
│  │ (#B87333)      │  │  Massive. Earthy. Precise.     │ │
│  └────────────────┘  └────────────────────────────────┘ │
│  Subtle dark grain texture  +  Sage green muted tones   │
│  Thick copper left-border "spec sheet" cards            │
│  Aged patina decorative lines as section dividers       │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 Color System

### Base Palette

| Token | Name | Hex | Usage |
|-------|------|-----|-------|
| `--color-forest` | Forest Void | `#080F09` | **Page background** — near black, green tint |
| `--color-surface` | Dark Moss | `#0E1A10` | Card backgrounds |
| `--color-surface-2` | Deep Canopy | `#172A1A` | Elevated surfaces, inputs |
| `--color-surface-3` | Iron Branch | `#253527` | Borders, dividers |
| `--color-copper` | Copper | `#B87333` | **Primary accent** — CTAs, highlights |
| `--color-copper-light` | Light Copper | `#D4915A` | Hover states, gradients |
| `--color-copper-glow` | Copper Glow | `rgba(184,115,51,0.12)` | Subtle glow backgrounds |
| `--color-copper-dark` | Dark Copper | `#8C5A27` | Pressed states |
| `--color-sage` | Aged Sage | `#8FA88C` | **Secondary accent** — muted UI elements |
| `--color-parchment` | Warm Parchment | `#EDE8E0` | Primary text |
| `--color-mist` | Forest Mist | `#8A9E8B` | Secondary text |
| `--color-fade` | Deep Fade | `#566257` | Muted/disabled text |
| `--color-site-green` | Bright Site | `#4CAF72` | Success, confirmed, available |
| `--color-clay` | Fired Clay | `#D4915A` | Warnings, pending states |
| `--color-alert` | Alert Red | `#C0392B` | Errors, cancelled |

### Status Color Map

| Status | Color | Feel |
|--------|-------|------|
| Pending | `--color-clay` | Warm, under consideration |
| Confirmed | `--color-site-green` | Go signal |
| Dispatched / Active | `--color-copper` | Moving, copper in motion |
| Delivered / Completed | `--color-parchment` at 50% | Calm, done |
| Cancelled | `--color-alert` | Stop |

---

## 🔤 Typography System

### Font Stack

```css
/* Display — for massive headings, hero text */
font-family: 'Bebas Neue', sans-serif;
/* Source: Google Fonts — tall, condensed, industrial */

/* Editorial — for section titles, card headers */
font-family: 'DM Serif Display', serif;
/* Source: Google Fonts — authoritative, editorial */

/* UI & Body — for all interface text */
font-family: 'Inter', sans-serif;
/* Source: Google Fonts — clean, legible, standard */

/* Data & Mono — for codes, prices, IDs, specs */
font-family: 'Space Mono', monospace;
/* Source: Google Fonts — engineering/technical feel */
```

### Type Scale

| Token | Size | Weight | Font | Usage |
|-------|------|--------|------|-------|
| `--text-display` | 96–140px | 400 | Bebas Neue | Hero headline |
| `--text-h1` | 56px | 400 | Bebas Neue | Page titles |
| `--text-h2` | 38px | 400 | DM Serif Display | Section headers |
| `--text-h3` | 24px | 600 | Inter | Card titles |
| `--text-h4` | 18px | 600 | Inter | Sub-sections |
| `--text-body-lg` | 16px | 400 | Inter | Body text |
| `--text-body` | 14px | 400 | Inter | UI text |
| `--text-small` | 12px | 400 | Inter | Captions, labels |
| `--text-data` | 14–32px | 700 | Space Mono | Prices, IDs, specs |
| `--text-tag` | 11px | 700 | Inter (uppercase) | Badges, tags |

---

## 📐 Grid & Layout System

### The "Blueprint Grid"

The entire layout uses an **invisible blueprint grid** — 12-column with precise gutters. Key pages break the symmetry intentionally with **asymmetric splits** (e.g., 5/7, 4/8 columns) for editorial tension.

```
Desktop: 12-col, 24px gutter, 80px side padding
Tablet:   8-col, 20px gutter, 40px side padding
Mobile:   4-col, 16px gutter, 20px side padding
```

### Spacing Scale (8pt system)
```
4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px, 128px
```

### Breakpoints
```
xs:  < 480px   (Mobile S)
sm:  480–768px (Mobile L / Tablet P)
md:  768–1024px (Tablet L)
lg:  1024–1280px (Laptop)
xl:  > 1280px  (Desktop)
```

---

## 🧱 Component Design Library

### 1. Navbar

```
┌─────────────────────────────────────────────────────────┐
│ [LOGO: bold wordmark]  Materials  Vehicles  Vendors  ..  │
│                                     [Login] [Get Started]│
│─────────────────── 1px amber line at very bottom ───────│
```

- **Background**: `#0D0D0D` with 80% backdrop blur on scroll
- **Logo**: Bold wordmark "BUILDCO" in Bebas Neue, amber period at end
- **Links**: Inter 14px, uppercase tracking, bone color → amber on hover
- **CTA Button**: Ember amber, no border radius (0px — sharp edges), uppercase
- **Scroll behavior**: Adds a `1px` amber bottom border + `box-shadow` on scroll

---

### 2. Material & Vehicle Cards — "Spec Sheet" Design

The most distinctive UI element. Cards are designed to look like **material specification data sheets**.

```
┌──┬────────────────────────────────────────────────────┐
│  │  [MATERIAL IMAGE — full bleed top, 200px]          │
│4 │──────────────────────────────────────────────────  │
│px│  [TAG: CEMENT | IN STOCK]           [VENDOR badge] │
│  │  Portland Cement                                    │
│AM│  Grade 53 OPC                                      │
│BE│  ─────────────────────────────────────────────     │
│R │  PRICE PER BAG          UNIT        STOCK           │
│  │  NPR 850               50KG        240 bags         │
│  │  ─────────────────────────────────────────────     │
│  │  [📍 3.2 km from you]      [Add to Cart →]         │
└──┴────────────────────────────────────────────────────┘
```

**Key details:**
- `4px` left border in `--color-ember`
- Dark surface `#141414` background
- Price in `Space Mono` bold, bone color — large
- "Spec row" (price / unit / stock) uses a 3-col mini-grid, gray dividers
- Distance in muted ash color with location pin icon
- Hover: card lifts `translateY(-4px)`, left border expands to `6px`, ambient amber glow on card shadow

---

### 3. Vehicle Cards — "Equipment Panel" Design

```
┌──────────────────────────────────────────────────────────┐
│  [VEHICLE IMAGE — dark overlay gradient]                  │
│  ┌────────────────────────────────────────────────────┐  │
│  │ ▶  HYDRAULIC EXCAVATOR             [AVAILABLE ●]   │  │
│  │    CAT 320 — 20 Ton Class                          │  │
│  └────────────────────────────────────────────────────┘  │
│─────────────────────────────────────────────────────────  │
│  RATE / DAY         DRIVER          VENDOR               │
│  NPR 12,000        ✓ INCLUDED      BuildCraft Ltd        │
│─────────────────────────────────────────────────────────  │
│  [CHECK AVAILABILITY]                  [BOOK NOW →]      │
└──────────────────────────────────────────────────────────┘
```

- Image has a dark-to-transparent gradient overlay (bottom 40%)
- Vehicle name overlaid on image bottom, bold, bone color
- `DRIVER INCLUDED` in site-green, small caps
- Availability dot pulses with a CSS animation (green glow pulse)

---

### 4. Primary Button

```
┌───────────────────────────────┐
│  ORDER MATERIALS  →           │
└───────────────────────────────┘
```

- Border-radius: `0px` (sharp — construction precision)
- Background: `--color-ember`
- Text: `#0D0D0D`, Bebas Neue or Inter 700, uppercase, 13px tracking
- Hover: background `--color-ember-dark`, `translateX(3px)` on the arrow icon
- Transition: `200ms cubic-bezier(0.16, 1, 0.3, 1)`

### 5. Ghost / Secondary Button

```
┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
  VIEW DETAILS  ↗
└ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
```

- Border: `1px solid --color-surface-3`
- Text: `--color-bone`
- Hover: border becomes `--color-ember`, text becomes amber

---

### 6. Status Badge

```
● CONFIRMED     ● PENDING     ● DISPATCHED
```

- `Space Mono` 11px, uppercase
- Colored dot + colored text, no background
- Or with background: `color + 15` opacity pill, small

---

### 7. Form Inputs

- Background: `--color-surface-2`
- Border: `1px solid --color-surface-3`
- Border-radius: `0px` — sharp
- Focus: border becomes `1px solid --color-ember`, no box-shadow — clean
- Label: uppercase Inter 11px, `--color-ash`, letter-spacing 2px above input

---

### 8. Map Component (Leaflet — Dark Theme)

- Tile: **CartoDB DarkMatter** (free, no API key)
  `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png`
- Vendor pin: Custom amber SVG marker, bold
- Delivery pin: White circle marker with ember ring
- Route line: Dashed `--color-ember` line, `stroke-dasharray`
- Map container: `2px solid --color-surface-3` border, no border-radius

---

### 9. Order Status Timeline

```
  ● PLACED                Aug 4, 09:00
  │
  ● CONFIRMED             Aug 4, 09:30  ← current
  │
  ○ DISPATCHED            —
  │
  ○ DELIVERED             —
```

- Vertical line, `2px`, `--color-surface-3`
- Completed nodes: filled amber `●`
- Current node: amber with outer pulsing ring animation
- Pending nodes: hollow circle, `--color-cement`
- Status text: Inter 14px; time: Space Mono 12px `--color-ash`

---

### 10. Bento Stats Grid (Admin / Dashboard)

```
┌─────────────────┬──────────────┬──────────────┐
│   142           │   38         │   NPR 4.2M   │
│   TOTAL ORDERS  │  VENDORS     │  TOTAL VALUE  │
├─────────────────┴──────────────┤──────────────┤
│   RECENT ACTIVITY (list)       │  CHART       │
└────────────────────────────────┴──────────────┘
```

- Numbers: Bebas Neue 72px, bone color
- Labels: Inter 11px, uppercase, ash color
- Grid: CSS Grid bento layout, no uniform sizing
- Borders: `1px solid --color-surface-3`

---

## 📄 Page-by-Page Design Specs

### 🏠 Homepage

**Hero Section** (Full viewport height)
```
┌─────────────────────────────────────────────────────────┐
│ [grain texture overlay]                                  │
│                                                         │
│  WE BUILD                                               │
│  THE BUILDERS.                   ← Bebas Neue 120px     │
│                           [amber dot floating graphic]  │
│  Source materials & heavy equipment                     │
│  from verified vendors — delivered to your site.        │
│                                                         │
│  [ORDER MATERIALS →]  [HIRE EQUIPMENT →]                │
│                                                         │
│  ─────────────────────────────────────────────          │
│  1,200+ Materials   84 Vendors   320+ Equipment Units   │
└─────────────────────────────────────────────────────────┘
```

- Background: `--color-void` with subtle grain SVG texture overlay (CSS noise filter)
- Hero text: Bebas Neue, `120px`, bone color — the word "BUILDERS." in amber
- Floating geometric: a large amber circle `100px`, blurred, low opacity — positioned top-right
- Stats row: Space Mono numbers, separated by `1px` vertical lines

**Featured Categories Strip**
- Horizontal scrollable pill row: `[🧱 CEMENT]  [⚙️ STEEL]  [🪨 AGGREGATE]  [🚛 TRUCKS]`
- Pills: sharp corners, `1px --color-surface-3` border, hover → amber fill

**Vendor Map Section** (Full-width)
```
┌─────────────────────────────────────────────────────────┐
│  VENDORS NEAR YOU                        [FILTER ▼]     │
│  ┌───────────────────────┬─────────────────────────┐    │
│  │  [Leaflet Dark Map]   │  [Vendor Card List]      │    │
│  │  with amber pins      │  scrollable, 3 visible  │    │
│  └───────────────────────┴─────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

**"How It Works" Section**
```
  01          02          03          04
  ─────────   ─────────   ─────────   ─────────
  BROWSE      COMPARE     ORDER       TRACK
  CATALOG     VENDORS     & BOOK      LIVE
```
- Large numbered steps `01 02 03 04` in Bebas Neue 48px amber
- Below each: short 2-line description in Inter 14px ash

---

### 🧱 Materials Browse Page

```
┌─────────┬────────────────────────────────────────────┐
│ FILTERS │  [SORT ▼]  Results: 142 items              │
│         │  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ Category│  │ Card     │ │ Card     │ │ Card     │   │
│ ─────── │  └──────────┘ └──────────┘ └──────────┘   │
│ Vendor  │  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ ─────── │  │ Card     │ │ Card     │ │ Card     │   │
│ Price   │  └──────────┘ └──────────┘ └──────────┘   │
│ ─────── │                                            │
│ Distance│                                            │
└─────────┴────────────────────────────────────────────┘
```

- Left filter panel: sticky, `240px` wide, `--color-surface` background, sharp borders
- Filter headers: uppercase Inter 11px, `--color-ash`, letter-spacing
- Cards: 3-col on desktop → 2-col tablet → 1-col mobile
- Filter toggles: amber checkbox (custom, square — no border-radius)

---

### 📄 Material Detail Page

```
┌───────────────────────────────┬────────────────────────┐
│ [Large Product Image Gallery] │ PORTLAND CEMENT OPC 53  │
│ [thumb1] [thumb2] [thumb3]    │ ─────────────────────── │
│                               │ Vendor: BuildCraft Ltd  │
│                               │ ★ 4.8  (124 reviews)    │
│                               │ ─────────────────────── │
│                               │ NPR 850 / BAG           │
│                               │ ─────────────────────── │
│                               │ QTY  [─] [  3  ] [+]    │
│                               │ Delivery Address [MAP]   │
│                               │ ─────────────────────── │
│                               │ [ADD TO CART →]          │
├───────────────────────────────┴────────────────────────┤
│ VENDOR LOCATION                                        │
│ [Full-width dark map — shows vendor pin + distance]    │
│ "Vendor is 4.2 km from your location — negotiate?"     │
├────────────────────────────────────────────────────────┤
│ PRODUCT SPECIFICATIONS (spec sheet table style)        │
│ Grade | Weight | Setting Time | Standards | Shelf Life  │
└────────────────────────────────────────────────────────┘
```

- "Spec sheet" table: alternating row background `#141414` / `#1A1A1A`
- Map section has callout: *"Distance from vendor: 4.2km — use this to negotiate price"* — amber info banner

---

### 🚛 Vehicles Browse & Detail

Same layout as materials, with additional:
- **Availability Calendar** on detail page (inline, dark themed)
- `DRIVER INCLUDED` badge always visible in site-green
- Booking form: date range picker (custom dark), purpose textarea, delivery location pin

---

### 🗺️ Order Detail (Real-time Tracking)

```
┌──────────────────────────────────────────────────────────┐
│ ORDER #BLD-2847          STATUS: DISPATCHED ●            │
├─────────────────────────┬────────────────────────────────┤
│ STATUS TIMELINE         │ DELIVERY MAP                   │
│                         │ [Dark Leaflet Map]             │
│ ● PLACED     09:00      │ [Vendor 📍] ──── [You 📍]      │
│ ● CONFIRMED  09:30      │                                │
│ ◉ DISPATCHED 10:15 ←   │                                │
│ ○ DELIVERED  —          │                                │
├─────────────────────────┴────────────────────────────────┤
│ ORDER ITEMS (spec-sheet style table)                     │
│ Portland Cement OPC53    × 50 bags    NPR 42,500         │
└──────────────────────────────────────────────────────────┘
```

---

### 🏪 Vendor Dashboard

Bento grid layout:

```
┌─────────────────┬────────────────┬────────────────┐
│  38             │  12            │  NPR 2.1M      │
│  LISTINGS       │  ACTIVE ORDERS │  REVENUE       │
├─────────────────┴────────────────┤                │
│  INCOMING ORDERS (live feed)     │  QUICK ACTIONS │
│  [Socket-updated list]           │  + Add Item    │
│                                  │  + Add Vehicle │
├──────────────────────────────────┴────────────────┤
│  YOUR LOCATION ON MAP (editable)                  │
└───────────────────────────────────────────────────┘
```

---

## ✨ Animation System

### Micro-interactions

| Interaction | Animation | Duration | Easing |
|-------------|-----------|----------|--------|
| Button hover | `translateX(3px)` on arrow | 150ms | `ease-out` |
| Card hover | `translateY(-4px)` + shadow expand | 200ms | `cubic-bezier(0.16,1,0.3,1)` |
| Card hover border | left border `4px → 6px` | 200ms | `ease` |
| Input focus | border color + subtle `scaleY(1.01)` | 150ms | `ease` |
| Nav link | amber underline slides in from left | 200ms | `ease-out` |
| Status badge | dot pulses (available vehicles) | 2s infinite | `ease-in-out` |

### Page Entrance Animations

```css
/* Staggered card reveal on scroll */
.card { opacity: 0; transform: translateY(24px); }
.card.visible { opacity: 1; transform: translateY(0); }
transition: 400ms cubic-bezier(0.16, 1, 0.3, 1);
/* Each card delayed by: index × 60ms */
```

### Hero Text Animation
- Words appear with `clipPath: inset(0 100% 0 0)` → `inset(0 0% 0 0)` (reveal sweep)
- Line 1 enters, then line 2 enters 200ms later
- Stats count up from 0 on page load (JavaScript counter)

### Real-time WebSocket Animation
- New order notification: slides in from right, amber left border, auto-dismisses
- Status update: timeline node "pops" with scale `1 → 1.2 → 1` bounce
- Available status dot: `box-shadow 0 0 0 4px rgba(E8621A, 0.3)` pulse animation

---

## 🔠 Iconography & Visual Accents

- **Icon set**: [Phosphor Icons](https://phosphoricons.com/) — stroke style, consistent weight
- **Decorative elements**:
  - Thin horizontal `1px` lines in `--color-surface-3` as section dividers
  - Large background numbers `01 / 02` in Bebas Neue, `10%` opacity (section counters)
  - Diagonal "construction tape" stripe pattern — `repeating-linear-gradient(45deg, ...)` — used sparingly as section backgrounds or empty state illustrations

---

## 📱 Responsive Rules

| Breakpoint | Key Changes |
|------------|------------|
| Desktop | 3-col cards, side filter panel, 50/50 map splits |
| Tablet | 2-col cards, collapsible filter drawer |
| Mobile | 1-col cards, bottom-sheet filter, full-width map |
| Mobile Nav | Hamburger → full-screen dark overlay menu (Bebas Neue links, huge) |

---

## 🎨 Design Token Summary (CSS Variables)

```css
:root {
  /* Colors — IRON FOREST palette */
  --color-forest: #080F09;
  --color-surface: #0E1A10;
  --color-surface-2: #172A1A;
  --color-surface-3: #253527;
  --color-copper: #B87333;
  --color-copper-light: #D4915A;
  --color-copper-dark: #8C5A27;
  --color-copper-glow: rgba(184, 115, 51, 0.12);
  --color-sage: #8FA88C;
  --color-parchment: #EDE8E0;
  --color-mist: #8A9E8B;
  --color-fade: #566257;
  --color-site-green: #4CAF72;
  --color-clay: #D4915A;
  --color-alert: #C0392B;

  /* Typography */
  --font-display: 'Bebas Neue', sans-serif;
  --font-editorial: 'DM Serif Display', serif;
  --font-ui: 'Inter', sans-serif;
  --font-data: 'Space Mono', monospace;

  /* Spacing */
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;
  --space-4: 16px;  --space-6: 24px;  --space-8: 32px;
  --space-12: 48px; --space-16: 64px; --space-24: 96px;

  /* Borders */
  --border-subtle: 1px solid var(--color-surface-3);
  --border-accent: 4px solid var(--color-copper);
  --radius: 0px; /* Sharp everywhere — precision */
  --radius-pill: 2px; /* Only for status badges */

  /* Shadows */
  --shadow-card: 0 4px 24px rgba(0, 0, 0, 0.5);
  --shadow-card-hover: 0 12px 40px rgba(0, 0, 0, 0.7), 0 0 0 1px var(--color-copper);
  --shadow-copper: 0 0 28px rgba(184, 115, 51, 0.18);

  /* Transitions */
  --ease-standard: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-fast: 150ms;
  --duration-base: 200ms;
  --duration-slow: 400ms;
}
```

---

## 📋 Design Don'ts

- ❌ No rounded corners on primary UI (cards, buttons, inputs) — sharpness = precision
- ❌ No generic stock construction images — use real material textures or dark placeholders
- ❌ No light mode (dark-only in Phase 1)
- ❌ No gradient backgrounds (except hero grain) — flat dark forest surfaces only
- ❌ No AI illustration styles (no isometrics, no "cute" vector people)
- ❌ No blue or amber as accent — **copper `#B87333` is the only warm accent**
- ❌ No bright greens — forest surfaces are dark and muted; only `--color-site-green` (#4CAF72) for confirmed statuses
- ❌ No excessive drop shadows on text

---

> [!TIP]
> Start the frontend by setting up the **design token CSS file** (`tokens.css`) and importing all 4 Google Fonts first. Every component should reference tokens only — never hardcoded colors.

> [!NOTE]
> The **"IRON FOREST"** concept has 4 non-negotiable identity pillars across all breakpoints: **dark forest void background**, **copper `#B87333` as the only warm accent**, **sharp zero-radius corners**, and **Bebas Neue display headlines**. These 4 elements must never be compromised.
