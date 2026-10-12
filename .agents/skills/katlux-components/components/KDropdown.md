### `KDropdown`
- **Purpose**: Floating dropdown panel with smart viewport-aware positioning. Teleports its content to the target portal to escape overflow-hidden ancestors.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `v-model:isOpen` | `boolean` | `false` | `true`, `false` | Controls open/closed state |
| `fullWidth` | `boolean` | `false` | `true`, `false` | Sets min-width to match anchor element width |
| `anchorEl` | `HTMLElement` | `undefined` | Any element ref | The element the dropdown is positioned relative to |
| `teleportTo` | `string` | `'body'` | CSS selector | Override teleport target (auto-detects modal portals) |
| `direction` | `string` | `'auto'` | `'auto'`, `'bottom'`, `'top'`, `'left'`, `'right'` | Preferred opening direction. `'auto'` measures available space and picks the best fit (prefers bottom → top → right → left). Forced values fall back gracefully if space is insufficient. |
| `align` | `string` | `'left'` | `'left'`, `'right'` (for vertical dirs); `'top'`, `'bottom'` (for horizontal dirs) | Secondary cross-axis alignment. For top/bottom directions: aligns the dropdown's left or right edge with the anchor. For left/right directions: aligns the dropdown's top or bottom edge with the anchor. |

- **Direction & Align Combinations**:
  - `direction="bottom"` (default): opens below anchor. `align="left"` (default) left-aligns to anchor; `align="right"` right-aligns to anchor.
  - `direction="top"`: opens above anchor. Same left/right align semantics.
  - `direction="right"`: opens to the right of the anchor. `align="top"` (default for horizontal) top-aligns; `align="bottom"` bottom-aligns.
  - `direction="left"`: opens to the left of the anchor. Same top/bottom align semantics.
  - `direction="auto"`: measures viewport space at open time and picks best direction automatically.
