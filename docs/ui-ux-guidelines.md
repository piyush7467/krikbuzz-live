# UI/UX Guidelines

- **Broadcast Aesthetic**: Dark navy/charcoal foundation with cricket-green accent for live state and primary actions. High-contrast typography and tabular numerals (`tabular-nums`) for scores.
- **Mobile-First (360px+)**: No horizontal overflow. Live score remains immediately visible. Touch targets >= 44px.
- **Navigation**: Mobile bottom navigation with 5 tabs: Live, Predictions, Leaderboard, Fan Zone, Ask AI.
- **Truthful State**: Display `Live`, `Reconnecting`, or `Offline` based on actual WebSocket state. Implement loading skeletons, empty states, error states, and locked/disabled states.
- **Accessibility**: Semantic HTML, keyboard navigation, visible focus rings, screen-reader live regions, and `prefers-reduced-motion` support. Do not rely on color alone for status.

