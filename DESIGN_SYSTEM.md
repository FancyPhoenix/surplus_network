# Surplus Network: Developer Style Guide

> Source: the Figma design system (variables and styles use the prefix `surplus/`). Inspect any layer in Figma Dev Mode to see which token it uses.
> **Rule:** wherever possible, use the token name, not the raw hex value.

---

## 1. Colors

### Brand (green): Tailwind `brand-*`

| Figma name | Hex | Tailwind token | Used for |
|---|---|---|---|
| green/700 | `#0B6B3D` | `brand-700` | Hover/pressed states, seller headers, prices |
| green/600 | `#0F8A4F` | `brand-600` | Primary buttons, buyer headers, active tabs |
| green/500 | `#22A565` | `brand-500` | Live dots, icons on light green |
| green/100 | `#E4F5EC` | `brand-100` | Selected states, tags, info boxes |
| green/50  | `#F1FAF5` | `brand-50`  | Upload areas, very light fills |

### Neutral: Tailwind `ink-*`

| Figma name | Hex | Tailwind token | Used for |
|---|---|---|---|
| neutral/900 | `#13211A` | `ink-900` | Main text, dark admin header |
| neutral/600 | `#5B6B63` | `ink-600` | Secondary text, inactive icons |
| neutral/400 | `#93A29A` | `ink-400` | Placeholders and disabled states **only** |
| neutral/200 | `#E2E9E5` | `ink-200` | Borders, dividers |
| neutral/100 | `#F4F7F5` | `ink-100` | Page background, inner panels |
| white       | `#FFFFFF` | `white`   | Cards, inputs, top bars |

### Status: Tailwind `warn-*` and `danger-*`

| Figma name | Hex | Tailwind token | Used for |
|---|---|---|---|
| amber/100 | `#FFF3DC` | `warn-100` | Low stock, pending, allergens (background) |
| amber/500 | `#F29A0B` | `warn-500` | Icons and borders only, **not text** |
| amber/700 | `#B45309` | `warn-700` | Text on amber backgrounds |
| red/100   | `#FDECEC` | `danger-100` | Report, sold out, hidden (background) |
| red/500   | `#D64545` | `danger-500` | Danger buttons, red icons |
| red/600   | `#B83232` | `danger-600` | Small red text |

### Contrast rules (WCAG AA): must follow

- **Amber text:** use `warn-700` (4.6:1). `warn-500` on `warn-100` is only 2.0:1, so keep `warn-500` for icons and borders.
- **Small red text** (pills, links): use `danger-600` (5.2:1 on `danger-100`). `danger-500` is fine for buttons with white text and for icons.
- **`ink-400`** (2.7:1) is for placeholders and disabled states only. Never use it for information people need to read.
- **White on `brand-600`** is 4.4:1, which is fine for 16px ExtraBold buttons. For smaller white text, use `brand-700` (6.6:1).

---

## 2. Typography

**Font:** Plus Jakarta Sans (Google Fonts), loaded with `next/font/google` as the CSS variable `--font-jakarta`.
**Weights used:** 500 Medium, 600 SemiBold, 700 Bold, 800 ExtraBold.
Figma text styles are named `surplus/...`.

| Style | Tailwind class | Size / line-height | Weight | Used for |
|---|---|---|---|---|
| Display   | `text-display` | 44px / 52px | 800 ExtraBold | Desktop sign-in hero headline |
| H1        | `text-h1`      | 30px / 38px | 800 ExtraBold | Desktop page titles |
| H1 mobile | *(not in config; see note below)* | 26px / 32px | 800 ExtraBold | Mobile screen headings (sign in, empty states) |
| H2        | `text-h2`      | 24px / 30px | 800 ExtraBold | Settings panel titles, big prices |
| H3        | `text-h3`      | 20px / 26px | 800 ExtraBold | Mobile hero text, shop names on profile |
| Title     | `text-title`   | 18px / 24px | 800 ExtraBold | Top bar titles, section headers |
| Button    | `text-button`  | 16px / 20px | 800 ExtraBold | Primary buttons, prices on cards |
| Body L    | `text-body-lg` | 15px / 22px | 700 Bold      | Food names, input values, list titles |
| Body      | `text-body`    | 14px / 21px | 500 Medium    | Default body text, menu items |
| Body S    | `text-body-sm` | 13px / 19px | 500 Medium    | Descriptions, secondary text |
| Caption   | `text-caption` | 12px / 17px | 500 Medium    | Meta info: distance, pick-up time, timestamps |
| Micro     | `text-micro`   | 11px / 16px | 700 Bold      | Pills, badges, field hints |

> Note: for Body L to Micro, the config sets only size and line-height. Add the weight class yourself (for example `text-body-lg font-bold`, `text-body font-medium`, `text-micro font-bold`).

**Text rules**
- **Prices:** Button or H2 style, ExtraBold, `brand-700`.
- **Old price:** Caption, Medium, `ink-400`, with a strikethrough (`line-through`).
- **Sentence case everywhere:** "Post extra food", **not** "Post Extra Food".

---

## 3. Spacing, corners and shadows

### Spacing: 4-point scale
`4, 8, 12, 16, 20, 24, 32, 40, 48` px. These map to Tailwind `1, 2, 3, 4, 5, 6, 8, 10, 12`.

**Common values**
| Use | Value |
|---|---|
| Icon to text | 4px (`gap-1`) |
| Chip gaps | 8px (`gap-2`) |
| Card gaps | 12px (`gap-3`) |
| Card padding and screen edges (mobile) | 16px (`p-4` / `px-4`) |
| Desktop gaps | 24px (`gap-6`) |

**Page padding**
- Mobile: 16px side padding.
- Desktop: 120px side padding, **1200px max content width** (`max-w-content`).

### Corner radius

| Value | Tailwind | Used for |
|---|---|---|
| 8px  | `rounded-badge`  | Small badges |
| 12px | `rounded-xl`     | Icon boxes, small buttons, inputs on desktop |
| 14px | `rounded-btn`    | Buttons, inputs |
| 18px | `rounded-card`   | Cards |
| 24px | `rounded-dialog` | Desktop cards, dialogs, sheets |
| full | `rounded-full`   | Pills, avatars, chips |

### Shadows (Figma effect styles)

| Figma style | Tailwind | CSS value | Used for |
|---|---|---|---|
| Shadow/Card  | `shadow-card`  | `0 4px 14px rgba(13,51,31,0.08)`  | Food cards, listing cards |
| Shadow/CTA   | `shadow-cta`   | `0 8px 18px rgba(15,138,79,0.28)` | Big green "Post food" button |
| Shadow/Toast | `shadow-toast` | `0 8px 20px rgba(0,0,0,0.20)`     | Toasts and pop-ups |

---

## 4. Component specs

The Food card and the Listing card are real Figma components (see the Components section in Figma).

### Primary button (example label: "Post food")
- Height **50px**, padding **15px vertical / 16px horizontal**, radius **14px**
- Text: Button style (16px / 800), **white** on `brand-600`
- Pressed/hover: `brand-700`
- Disabled: **40% opacity**

### Secondary button (example label: "Post another item")
- **White** background, **1.5px** border `ink-200`
- Text: Body L Bold, `ink-900`
- **Outline-green variant:** border `brand-600`, text `brand-700`

### Danger button (example label: "Mark sold out")
- `danger-500` background, white text
- **Soft variant** (inside cards): `danger-100` background + `danger-600` text, padding **7px / 12px**, radius **10px**

### Pills and badges (examples: "3 left", "Last one!", "Live", "Location set")
- Padding **3px vertical / 9px horizontal**, full radius
- Text: Micro style (11px / 700)
- Text uses the **dark shade of the same color family**, for example:
  - Amber pill: `bg-warn-100` + `text-warn-700`
  - Red pill: `bg-danger-100` + `text-danger-600`
  - Green pill: `bg-brand-100` + `text-brand-700`
  - Solid "Live" pill: `bg-brand-600` + white text

### Input field
- Padding **14px**, radius **14px**, **1.5px** border `ink-200`
- **Focus:** 2px `brand-600` border
- **Label:** Body S Bold, above the input
- **Hint:** Micro Medium `ink-600`, below the input
- **Required marker:** red `*`

### Card
- **White** background, radius **18px**, **1px** border `ink-200`
- Shadow: `shadow-card`
- Padding **14–16px**
- **12px gap** between cards
- Content text: Body S

---

## 5. Layout, breakpoints and icons

### Breakpoints

| Device | Width | Rules |
|---|---|---|
| **Mobile** | below 768px (designed at **390px**) | Bottom navigation, single column, sticky bottom action bars |
| **Tablet** | 768–1023px | Use the **mobile layout** with a **640px centered column** |
| **Desktop** | 1024px and up (designed at **1440px**) | Top navigation, 1200px content, card grids (**3 food cards** or **2 shops/listings** per row), settings with a left menu, pop-ups **centered** instead of bottom sheets |

> Tailwind mapping: default styles = mobile, `md:` (768px) = tablet, `lg:` (1024px) = desktop.

### Icons
- Library: **Lucide** (`npm install lucide-react`)
- Style: outline, **2px stroke**, round caps
- Sizes:
  - **12–14px** in pills and meta rows
  - **16–18px** in buttons and menus
  - **20–22px** in navigation
- Color: follows the text next to it. Inactive icons use `ink-600`; placeholders use `ink-400`.

---

## 6. Tailwind config

### 6a. Original config from the design file (Tailwind v3, `tailwind.config.ts`)

```ts
theme: {
  extend: {
    colors: {
      brand:  { 50:'#F1FAF5', 100:'#E4F5EC', 500:'#22A565', 600:'#0F8A4F', 700:'#0B6B3D' },
      ink:    { 100:'#F4F7F5', 200:'#E2E9E5', 400:'#93A29A', 600:'#5B6B63', 900:'#13211A' },
      warn:   { 100:'#FFF3DC', 500:'#F29A0B', 700:'#B45309' },
      danger: { 100:'#FDECEC', 500:'#D64545', 600:'#B83232' },
    },
    fontFamily: { sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'] },
    fontSize: {
      display:['44px',{lineHeight:'52px',fontWeight:'800'}], h1:['30px',{lineHeight:'38px',fontWeight:'800'}],
      h2:['24px',{lineHeight:'30px',fontWeight:'800'}], h3:['20px',{lineHeight:'26px',fontWeight:'800'}],
      title:['18px',{lineHeight:'24px',fontWeight:'800'}], button:['16px',{lineHeight:'20px',fontWeight:'800'}],
      'body-lg':['15px','22px'], body:['14px','21px'], 'body-sm':['13px','19px'], caption:['12px','17px'], micro:['11px','16px'],
    },
    borderRadius: { badge:'8px', btn:'14px', card:'18px', dialog:'24px' },
    boxShadow: {
      card:'0 4px 14px rgba(13,51,31,0.08)', cta:'0 8px 18px rgba(15,138,79,0.28)', toast:'0 8px 20px rgba(0,0,0,0.20)',
    },
    maxWidth: { content:'1200px' },
  },
}
```

### 6b. Same tokens for Tailwind v4 (`src/app/globals.css`)

Use this version if the project has Tailwind v4 (check with `npm ls tailwindcss`). Tailwind v4 has no `tailwind.config.ts`; tokens go in CSS. The class names stay the same as in 6a (`bg-brand-600`, `text-h1`, `rounded-card`, `shadow-cta`, `max-w-content`, and so on).

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-jakarta), system-ui, sans-serif;
}

@theme {
  /* Brand */
  --color-brand-50:  #F1FAF5;
  --color-brand-100: #E4F5EC;
  --color-brand-500: #22A565;
  --color-brand-600: #0F8A4F;
  --color-brand-700: #0B6B3D;

  /* Neutral */
  --color-ink-100: #F4F7F5;
  --color-ink-200: #E2E9E5;
  --color-ink-400: #93A29A;
  --color-ink-600: #5B6B63;
  --color-ink-900: #13211A;

  /* Status */
  --color-warn-100: #FFF3DC;
  --color-warn-500: #F29A0B;
  --color-warn-700: #B45309;
  --color-danger-100: #FDECEC;
  --color-danger-500: #D64545;
  --color-danger-600: #B83232;

  /* Type scale */
  --text-display: 44px; --text-display--line-height: 52px; --text-display--font-weight: 800;
  --text-h1: 30px;      --text-h1--line-height: 38px;      --text-h1--font-weight: 800;
  --text-h1-mobile: 26px; --text-h1-mobile--line-height: 32px; --text-h1-mobile--font-weight: 800;
  --text-h2: 24px;      --text-h2--line-height: 30px;      --text-h2--font-weight: 800;
  --text-h3: 20px;      --text-h3--line-height: 26px;      --text-h3--font-weight: 800;
  --text-title: 18px;   --text-title--line-height: 24px;   --text-title--font-weight: 800;
  --text-button: 16px;  --text-button--line-height: 20px;  --text-button--font-weight: 800;
  --text-body-lg: 15px; --text-body-lg--line-height: 22px;
  --text-body: 14px;    --text-body--line-height: 21px;
  --text-body-sm: 13px; --text-body-sm--line-height: 19px;
  --text-caption: 12px; --text-caption--line-height: 17px;
  --text-micro: 11px;   --text-micro--line-height: 16px;

  /* Radius */
  --radius-badge: 8px;
  --radius-btn: 14px;
  --radius-card: 18px;
  --radius-dialog: 24px;

  /* Shadows */
  --shadow-card: 0 4px 14px rgba(13, 51, 31, 0.08);
  --shadow-cta: 0 8px 18px rgba(15, 138, 79, 0.28);
  --shadow-toast: 0 8px 20px rgba(0, 0, 0, 0.20);

  /* Layout */
  --container-content: 1200px;
}

@layer base {
  body {
    @apply bg-ink-100 text-ink-900 font-sans text-body font-medium antialiased;
  }
}
```

> `text-h1-mobile` is added in 6b only, because H1 mobile is in the type table but not in the original config. Typical use: `text-h1-mobile lg:text-h1`.

### Font loading (`src/app/layout.tsx`)

```tsx
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
```

---

## 7. Quick rules for agents and developers

1. **Use tokens, never raw hex.** `bg-brand-600`, not `bg-[#0F8A4F]`.
2. **Follow the contrast rules in section 1.** Never use `warn-500` or `ink-400` for readable text.
3. **Every font size needs its weight.** Display to Button carry 800 already; add `font-bold` or `font-medium` for Body L to Micro.
4. **Spacing stays on the 4-point scale.** Avoid arbitrary values like `p-[13px]`.
5. **Build mobile-first.** Default = mobile, `md:` = tablet (640px centered column), `lg:` = desktop.
6. **Icons come from `lucide-react` only**, with a 2px stroke, sized by context.
7. **Text is in sentence case.**
