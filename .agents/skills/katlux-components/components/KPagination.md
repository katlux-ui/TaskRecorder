### `KPagination`
- **Purpose**: Pagination controls. Operates either connected directly to an `ADataProvider` or in standalone mode with two-way `v-model` binding.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | `undefined` | Optional data provider. When provided, automatically synchronizes with provider page and page size |
| `v-model` / `modelValue` | `number` | `1` | Active page number (standalone or override) |
| `v-model:currentPage` / `currentPage` | `number` | `1` | Explicit named prop for active page number |
| `v-model:pageSize` / `pageSize` | `number` | `10` | Items per page (standalone or override) |
| `totalItems` | `number` | `undefined` | Total record count (required for standalone mode without `dataProvider`) |
| `maxVisiblePages` | `number` | `10` | Maximum numeric page buttons shown |

> [!NOTE]
> **Mobile Pagination**: On viewports `<= 640px`, pagination controls automatically center. On viewports `<= 480px`, distant page numbers and ellipses are hidden, keeping only the active window and navigation arrows to avoid multi-line button wrapping.

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(page: number)` | Emitted when page changes (`v-model`) |
| `@update:currentPage` | `(page: number)` | Emitted when page changes (`v-model:currentPage`) |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes (`v-model:pageSize`) |
| `@change` | `(page: number)` | Emitted when page changes |
