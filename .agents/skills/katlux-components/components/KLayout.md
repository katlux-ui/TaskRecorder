### `KLayout`
- **Purpose**: Unified, slot-driven top-level application layout container. Adapts automatically based on slot presence (`header`, `aside`, `main`, `footer`) and dynamically forwards all slots to preset implementations.
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `header` | None | Top application header, navigation bar, and branding |
| `aside` | None | Sidebar / navigation tree / contextual drawer. When omitted, aside column collapses automatically and `main` expands to 100% width |
| `main` | None | Main application content area. If `#main` is not explicitly named, the default slot falls back here |
| `footer` | None | Application footer, status bar, and legal notices |
| `[custom]` | Dynamic | Any custom slot (`toolbar`, `statusbar`, `banner`, etc.) dynamically forwarded to preset components |
- **Presence-Based Adaptation**:
  No `variant` prop is needed. When `#aside` is not passed (e.g. checkout, login, or canvas view), `KLayout` automatically collapses the aside grid column and expands `#main` to full width.
- **Example Usage (Pug)**:
```pug
// Standard App Layout
KLayout
  template(#header)
    AppHeader
  template(#aside)
    TreeNavigation
  template(#main)
    NuxtPage
  template(#footer)
    AppFooter

// Checkout / Full-Width (omitting #aside)
KLayout
  template(#header)
    CheckoutHeader
  template(#main)
    CheckoutForm
  template(#footer)
    CheckoutFooter
```
