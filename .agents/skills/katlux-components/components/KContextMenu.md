### `KContextMenu`
- **Purpose**: Right-click popup actions positioned at specific coordinates. Teleports its content to avoid overflow issues.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model:isOpen` | `boolean` | `false` | Controls the visibility of the context menu |
| `x` | `number` | `0` | The horizontal coordinate (clientX) where the menu should open |
| `y` | `number` | `0` | The vertical coordinate (clientY) where the menu should open |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
- **Slots**: `default` (List of actions or content to display).
- **Keyboard Navigation & WAI-ARIA**:
  - Menu container is rendered with `role="menu"`, `aria-orientation="vertical"`, and `tabindex="-1"`.
  - Automatically focuses the first interactive item (`a`, `button`, `[role="menuitem"]`) upon opening.
  - `ArrowDown` / `ArrowUp`: Focus roving between menu items with cyclic wrapping.
  - `Home` / `End`: Focuses the first / last interactive menu item.
  - `Escape` / `Tab`: Dismisses the context menu and restores focus.

---

## 2.5. Feedback & Utilities
