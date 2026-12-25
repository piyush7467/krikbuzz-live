# Design System

Shared design tokens are defined in `client/src/styles/tokens.css` and mapped into Tailwind configuration:

- **Colors**:
  - Background: `#0B1120` (deep navy)
  - Surface: `#111827`, Elevated Surface: `#1E293B`
  - Primary / Live Accent: `#10B981` (cricket emerald)
  - Text: `#F8FAFC`, Muted Text: `#94A3B8`
  - Border: `#1E293B` / `#334155`
  - Semantic: Success `#10B981`, Warning `#F59E0B`, Danger `#EF4444`
- **Typography**: Inter / system-ui for UI, JetBrains Mono / tabular-nums for scores, overs, and sequence numbers.
- **Spacing & Radii**: 4px base scale; radii `6px` (sm), `10px` (md), `14px` (lg), `9999px` (pill).
- **Motion**: Fast transitions (`150ms`–`200ms`), disabled when `prefers-reduced-motion: reduce`.

