# Design System Master File — FoodSafe

> **LOGIC:** When building a specific page, first check `design-system/foodsafe/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file. Otherwise, follow the rules below.

> **NOTE ON GENERATION:** ui-ux-pro-max seeded this from a "food service" query and defaulted to a
> *landing page* pattern (App Store Style) with an event-orange palette. FoodSafe is a **native mobile
> app**, not a marketing site, and the brief fixes the brand to **green primary / orange secondary**.
> This file keeps the brand brief and the skill's a11y/touch/spacing intelligence; it discards the
> landing pattern and the orange-primary palette. Deviations are marked **[DEVIATION]**.

---

**Project:** FoodSafe — find restaurants, bars & cafés with special dietary options
**Platform:** React Native (Expo, managed) · iOS + Android · NativeWind v4
**Category:** Food discovery / map-centric utility app

---

## 1. Color Palette  **[DEVIATION: brand-driven, not skill orange]**

Brand identity is organic green. Orange is the warm secondary/CTA accent. These are the source of
truth and mirror `src/constants/theme.ts`.

| Role | Hex | NativeWind token | Usage |
|------|-----|------------------|-------|
| Primary | `#2D9B6F` | `primary` | Brand, active tab, primary buttons, vegan-ish accents |
| Primary Dark | `#1A6B4A` | `primary-dark` | Pressed primary, headers on green |
| On Primary | `#FFFFFF` | — | Text/icons on primary |
| Secondary | `#F4A261` | `secondary` | Highlights, secondary CTA, ratings warmth |
| Background | `#F8F9FA` | `background` | Screen background |
| Surface | `#FFFFFF` | `surface` | Cards, sheets, inputs |
| Error / Destructive | `#E53E3E` | `error` | Errors, remove-favorite, logout |
| Success | `#38A169` | `success` | Success toasts, confirmations |
| Text Primary | `#1A202C` | `text-primary` | Body & headings (contrast ≥ 4.5:1 on surface) |
| Text Secondary | `#718096` | `text-secondary` | Captions, meta (use ≥ 3:1, large only) |
| Border | `#E2E8F0` | `border` | Dividers, input borders |

**Dietary category colors** (markers + badges — color is never the *only* signal; always pair with a label/icon):

| Option | Hex | Token |
|--------|-----|-------|
| `gluten_free` | `#D97706` | amber |
| `lactose_free` | `#2563EB` | blue |
| `dairy_free` | `#7C3AED` | violet |
| `vegan` | `#2D9B6F` | green |

## 2. Typography  **[DEVIATION: Poppins/Inter over skill's Playfair/Karla]**

The skill suggested a serif "Restaurant Menu" pairing (Playfair Display SC + Karla). That suits an
elegant *menu/blog*, not a dense map+list utility where small-size legibility on markers, chips and
list rows dominates. **Poppins** (rounded, warm, friendly brand voice) for headings; **Inter**
(humanist, excellent at 12–14px) for body/UI. Both ship cleanly via `@expo-google-fonts`.

- Heading: **Poppins** (600/700)
- Body / UI: **Inter** (400/500/600)

Type scale (mirrors `Theme.typography`): h1 28/700 · h2 22/600 · h3 18/600 · body 16/400 · caption 13/400.
Line-height ≥ 1.5 on body. Use tabular figures for prices/distance.

## 3. Spacing (4/8pt rhythm)

`xs 4 · sm 8 · md 16 · lg 24 · xl 32 · xxl 48`. Radius: `sm 6 · md 12 · lg 16 · full 9999`.

## 4. Elevation

| Level | iOS shadow / Android elevation | Usage |
|-------|--------------------------------|-------|
| sm | `shadowOpacity 0.05, radius 2, y 1` / elevation 1 | Chips, subtle lift |
| md | `shadowOpacity 0.10, radius 6, y 4` / elevation 3 | Cards, buttons |
| lg | `shadowOpacity 0.10, radius 12, y 6` / elevation 8 | Bottom sheet, modals |

---

## 5. Component Specs (React Native, not web CSS)

### Button (primary)
- Min height **48** (touch target ≥ 44pt). `bg-primary`, `text-white`, `rounded-md`, `px-lg`.
- Pressed: `bg-primary-dark` (use `Pressable` with state-layer opacity ~0.9) — **no layout-shifting scale on layout-affecting elements**; subtle `scale 0.98` allowed via transform only.
- Loading: show `ActivityIndicator`, disable, keep width stable.
- Disabled: opacity 0.5 + `disabled` prop.

### Card (EstablishmentCard)
- `bg-surface rounded-lg p-md`, elevation md, gap-sm.
- Whole card is a `Pressable` → press feedback (opacity/ripple via `android_ripple`).
- Image uses `expo-image` with fixed aspect ratio (reserve space → no layout shift).

### Input
- Height ≥ 48, `bg-surface border border-border rounded-md px-md`, font 16 (avoids zoom).
- Focus: `border-primary` + ring. Visible label above (never placeholder-only). Error text below field in `text-error`.
- Use semantic keyboards (`keyboardType="email-address" | "phone-pad"`).

### Bottom Sheet (map marker / review)
- Surface `rounded-t-lg`, elevation lg, grabber handle, scrim 40–60% black behind.
- Swipe-down to dismiss + explicit close affordance. Animate from source, 200–300ms, interruptible.

### Dietary Badge
- Pill: category color at ~12% as bg, full color text/icon, label always present (e.g. "Sem glúten"). Never icon-only without label.

---

## 6. Navigation (app-native)  **[replaces skill's landing pattern]**

- **Bottom tabs ≤ 5** with icon **+ label**: Mapa · Lista · Favoritos · Perfil. Active state highlighted (color + weight). Mapa is the initial tab.
- Stack screens (`establishment/[id]`, `register`) push over tabs; back is predictable; deep link to detail falls back to `(tabs)/list`.
- After login, `replace` (don't push) to clear auth from the back stack.
- Respect safe areas (notch, home indicator, tab bar) for all fixed bars and CTAs.
- Support iOS swipe-back and Android predictive/back-button.

---

## 7. Motion

150–300ms micro-interactions; exit ~60–70% of enter. `transform`/`opacity` only. Respect reduced-motion. Tap feedback within ~100ms. Haptics (`expo-haptics`) on favorite & submit-review.

---

## 8. Anti-Patterns (Do NOT use)

- ❌ Emojis as structural icons → use `@expo/vector-icons` / Lucide, one consistent set & stroke width.
- ❌ Color as the only signal for a dietary category → always pair with label/icon.
- ❌ Placeholder-only inputs, errors only at top of form.
- ❌ Touch targets < 44pt; content under notch / behind tab bar.
- ❌ Instant (0ms) state changes; layout-shifting press states.
- ❌ Low-contrast gray-on-gray text (< 4.5:1 for body).
- ❌ Raw hex inside components → use theme tokens.

---

## 9. Pre-Delivery Checklist (App UI)

- [ ] No emojis as icons; one icon family, consistent stroke & sizing tokens.
- [ ] All tappable elements give pressed feedback (opacity/ripple) within ~100ms.
- [ ] Touch targets ≥ 44×44pt (hitSlop when icon smaller).
- [ ] Text contrast ≥ 4.5:1 (body) / ≥ 3:1 (large secondary), both light & (future) dark.
- [ ] Safe areas respected; lists not hidden behind tab bar/headers (content insets).
- [ ] Micro-interactions 150–300ms; reduced-motion respected.
- [ ] Inputs: visible labels, semantic keyboards, errors below field, ≥ 48px height.
- [ ] Dietary info conveyed by label+icon, not color alone.
- [ ] Lists virtualized (FlatList) with memoized rows.
- [ ] Tested at 375px width and landscape.
