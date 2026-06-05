# DESIGN.md

Design system for the content-writing client dashboard. Extracted from user-supplied screenshots
(used as **style inspiration only**; the domain is content orders, not invoicing). Light theme,
product register, restrained color strategy with one committed warm-red accent.

## Theme

**Light.** Scene: a content client at a daytime desk, scanning order status and filling a new-order
form, wanting calm focus. The dark sidebar anchors navigation; the workspace is bright and airy.

## Color (OKLCH — never pure black/white; neutrals tinted warm, hue ~40-60)

| Role | Value | Use |
|---|---|---|
| Accent | `oklch(0.63 0.20 27)` | Primary buttons, logo mark, active nav, "New order +", success check. ≤10% of surface. |
| Accent hover | `oklch(0.58 0.20 27)` | Hover/active of accent. |
| Accent foreground | `oklch(0.99 0.005 60)` | Text/icon on accent. |
| Background | `oklch(0.985 0.002 60)` | App canvas (warm light gray). |
| Card / surface | `oklch(0.997 0.001 60)` | Cards, inputs, panels. |
| Border | `oklch(0.92 0.003 60)` | 1px hairlines, input borders. |
| Sidebar | `oklch(0.20 0.008 40)` | Dark icon rail. |
| Sidebar foreground | `oklch(0.75 0.005 60)` | Inactive nav icons. |
| Foreground | `oklch(0.22 0.01 40)` | Primary text (not pure black). |
| Muted foreground | `oklch(0.55 0.01 50)` | Labels, secondary text, placeholders. |
| Positive | `oklch(0.70 0.15 165)` | Up-trend, completed, sparkline positive. |
| Negative | `oklch(0.62 0.20 25)` | Down-trend, overdue. |

### Status badge palette (orders, low-chroma pills)

draft → neutral `oklch(0.55 0.01 50)`; submitted → blue `oklch(0.60 0.12 250)`; in_progress → amber
`oklch(0.70 0.13 75)`; review → violet `oklch(0.58 0.16 300)`; completed → green
`oklch(0.65 0.15 160)`; cancelled → muted `oklch(0.60 0.02 50)`. Render as soft tinted background +
darker text of the same hue.

## Typography

- Family: **Geist Sans** (already wired via `next/font`), mono = Geist Mono for numbers/IDs if needed.
- Scale (≥1.25 between steps): page title ~30px/700 tight tracking; section ~18-20px/600; body
  ~14-15px/400; label ~12-13px/500 muted uppercase-ish (not all-caps). Body measure ≤72ch.
- Numbers in stat cards: large (~30-36px), 600-700, tabular.

## Shape, elevation, spacing

- Radius: cards ~14px (`--radius: 0.875rem`), inputs/buttons ~10px, badges pill.
- Shadow: single soft low layer, e.g. `0 1px 2px oklch(0.2 0.01 40 / 0.04), 0 4px 16px oklch(0.2 0.01 40 / 0.05)`.
- Spacing: generous, rhythmic. Vary padding for hierarchy; avoid uniform padding everywhere.

## Layout patterns (reused from screenshots)

- **Sidebar:** fixed dark icon rail ~64px — logo top, primary nav icons (dashboard, orders, etc.),
  gear + avatar at bottom. Tooltips on hover.
- **Page header:** large bold title with a breadcrumb beneath ("Orders / New order").
- **Stat row:** three cards — title + 3-dot menu, big number, trend (% vs last period) + inline
  sparkline. Vary them; do not make three identical cards.
- **Form + options:** main content card (the form) beside a right-hand options panel; panel rows =
  icon-square + title/subtitle + value + chevron.
- **Data table:** optional avatar/icon, columns, header row tint, row hover; header has search +
  filters; footer has pagination ("Page 1 of N", Prev/Next).
- **Success modal:** centered, red check badge in a ringed circle, bold title, muted subtitle, one
  accent button. Genuine confirmation only.

## Motion

- Ease-out (quart/quint/expo). No bounce/elastic. Don't animate layout properties; animate opacity
  and transforms. Subtle: 120-200ms for hovers, 200-280ms for entrance.

## Bans (enforced)

No side-stripe (border-left/right accent) on cards/rows; no gradient text; no decorative
glassmorphism; no hero-metric cliché (stat cards must carry real data); no identical card grids; no
em dashes in copy; no modal-first flows except the success confirmation.
