### `v-click-outside`
- **Purpose**: Detects click events outside the host element. Supports standalone function callbacks as well as options objects with `extraInside` exceptions (selectors, elements, or predicate functions).
- **Usage (Pug)**:
```pug
// Simple callback
div(v-click-outside="closeDropdown")
  p Dropdown Content

// With extra inside exclusion (e.g., trigger button)
div(v-click-outside="{ handler: closeDropdown, extraInside: '#open-btn' }")
```
