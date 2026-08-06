# Sesgo — Design System v1.0

Source: design reference image provided 2026-08-05 (dated "June 1, 2026" on the artboard). This file is the canonical, text-form reference for implementing UI — read this instead of re-uploading the image for future UI prompts.

## Brand

- Logotype: **Sesgo** (bold, black)
- Tagline: "Cobertura equilibrada de noticias, impulsada por IA."

## Typography

Font family: **Poppins** (geometric sans-serif) — load via `next/font/google`.

| Style | Size | Weight | Line height | Usage |
|---|---|---|---|---|
| H1 | 32px | Bold | 1.2 | Page / Screen Title |
| H2 | 24px | SemiBold | 1.3 | Section Title |
| H3 | 20px | SemiBold | 1.3 | Card / Module Title |
| H4 | 16px | Medium | 1.4 | Subheading |
| Body Large | 16px | Regular | 1.6 | Important content |
| Body Medium | 14px | Regular | 1.6 | Body text |
| Body Small | 13px | Regular | 1.6 | Supporting text |
| Caption | 11px | Regular | 1.4 | Labels, meta text |

## Colors

### Primary
- Text Primary — `#0D0D0F`
- Text Secondary — `#6B7280`
- Surface — `#F6F6F6`

### Semantic (bias meter) — localized for Argentina
The mockup labels these "Left / Center / Right" — in this app they map to the schema's `kirchnerista / centro / antikirchnerista` categories (see AGENTS.md sections 7 & 19), keeping the mockup's original color positions:
- Kirchnerista (was "Left Bias") — `#B42318` (red)
- Centro — `#E5E7EB` (light gray)
- Antikirchnerista (was "Right Bias") — `#1D4ED8` (blue)

### Neutrals
- BG Primary — `#FFFFFF`
- BG Secondary — `#F0F0F0`
- Border — `#E5E7EB`
- Divider — `#E5E7EB`

## Spacing system

4px base unit: `4, 8, 16, 24, 32, 40, 64` px.

## Grid system

- Container: 1280px
- Columns: 12
- Gutter: 24px
- Margin: 24px

## Shadows

| Size | Value |
|---|---|
| Small | `0px 1px 2px rgba(0,0,0,0.05)` |
| Medium | `0px 4px 12px rgba(0,0,0,0.08)` |
| Large | `0px 12px 24px rgba(0,0,0,0.12)` |

## Border radius

| Size | Value |
|---|---|
| Small | 4px |
| Medium | 8px |
| Large | 12px |
| Full | 9999px |

## Icons

Line style, 2px stroke, rounded caps (matches `lucide-react`'s default look, shadcn/ui's icon set of choice).

## UI elements

### Buttons

| Variant | Default | Hover | Outline | Disabled |
|---|---|---|---|---|
| Primary | black bg / white text | darker black bg | white bg / black border / black text | grayed out, no interaction |
| Secondary | white bg / black border / black text | light gray bg | white bg / black border | grayed out |
| Text | black text, no bg/border | blue text | — (not applicable) | — (not applicable) |

### Chip / Category

Rounded pill, light gray background, dark text, trailing `+` icon. Example chips: "World Cup", "IPL", "Business & Markets", "More".

### Bias meter

Horizontal 3-segment bar (kirchnerista / centro / antikirchnerista), each segment showing its label + percentage, colored per the semantic colors above, on a 0%–100% scale with a 50% midpoint tick.

## Card example (news card)

- Thumbnail image, top-right circular "info" icon overlay on the image
- Category line: `Category • Region` (e.g. "Politics • United States") in small caption text
- Title: H3, 2-line clamp
- Description: Body Medium, 1–2 lines
- Mini bias meter (3 segments with percentages)
- Footer meta row: clock icon + relative time (e.g. "2h ago"), bookmark icon + read time (e.g. "12 min read")

## Footer bar (design system artboard only, not app UI)

Dark background strip with logo, tagline, "Design System v1.0", date, and tagline "Stay consistent. Stay unbiased." — this is part of the design-system artboard itself, not a component to build into the app.
