### `KDatatable`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data engine |
| `visibleFields` | `string[]` | `null` | Array of keys to show (null = all) |
| `columnHeaders` | `Record<string, string>` | `{}` | Maps field keys to human-readable labels |
| `columnWidths` | `Record<string, string>` | `{}` | Maps field keys to CSS widths |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows. **Automatically enables multi-selection checkboxes** on rows and the header select-all toggle when provided |
| `cellSlots` | `Record<string, any>` | `undefined` | Custom cell slots map (alternative to template slots) |
| `headerSlots` | `Record<string, any>` | `undefined` | Custom header slots map (alternative to template slots) |
| `emptyStateText` | `string` | `'no result'` | Message when dataset is empty |
| `emptyFilterStateText`| `string` | `'no result found for filter'` | Message when filtered dataset is empty |
| `v-model:currentPage` / `currentPage` | `number` | `undefined` | Current page number with two-way sync to provider |
| `v-model:pageSize` / `pageSize` | `number` | `undefined` | Page size number with two-way sync to provider |
| `v-model:filter` / `filter` | `IDataFilter \| null` | `undefined` | Active filter object with two-way sync |
| `v-model:sortList` / `sortList` | `IDataSort[]` | `undefined` | Active sort definitions with two-way sync |
| `v-model:selectedRows` / `selectedRows`| `any[]` | `[]` | Array of currently selected row objects (preserved across page changes) |
| `v-model:selectAll` / `selectAll` | `boolean` | `false` | Header select-all boolean state |
| `v-model:unselectedRows` / `unselectedRows` | `any[]` | `[]` | Excluded row objects when `selectAll: true` in dataset scope |
| `selectAllScope` | `'page' \| 'dataset'` | `'page'` | Scope for header select-all toggle. Automatically defaults/overrides to `'dataset'` when `virtualScroll: true` |
| `virtualScroll` | `boolean` | `false` | Enables virtual DOM windowing and sticky headers for large datasets |
| `itemHeight` | `number` | `40` | Row height in pixels for virtual scroll window calculations |
| `viewportHeight` | `number` | `500` | Viewport container height in pixels for virtual scroll window |
| `buffer` | `number` | `5` | Buffer rows rendered above and below the viewport |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@update:filter` | `(filter: IDataFilter \| null)` | Emitted when filter changes |
| `@update:sortList` | `(sortList: IDataSort[])` | Emitted when sorting changes |
| `@update:selectedRows` | `(rows: any[])` | Emitted when selectedRows changes |
| `@update:selectAll` | `(all: boolean)` | Emitted when selectAll state changes |
| `@update:unselectedRows` | `(rows: any[])` | Emitted when unselectedRows changes |
| `@update:selectAllScope` | `(scope: 'page' \| 'dataset')` | Emitted when selectAllScope changes |

> [!NOTE]
> **Component-Level Selection Architecture (Option B)**:
> - **Pure Headless DataProvider**: DataProviders are strictly headless data services (fetching, sorting, filtering, caching, pagination) and contain **zero selection state**. This ensures multiple components (e.g. Datatable and Combobox, or multiple Datatables) can safely share the same data provider instance without selection crosstalk.
> - **Multi-Page Selection Retention**: Navigating across pages via pagination does NOT reset `selectedRows`. Selections across multiple pages are retained until explicitly deselected or cleared.
> - **Select All Scope (`selectAllScope: 'page' | 'dataset'`)**:
>   - `'page'` (Default): The header checkbox selects only the visible page rows and adds them to `selectedRows`. Navigating to another page keeps previous selections.
>   - `'dataset'`: The header checkbox sets `selectAll = true` as a fast flag without duplicating thousands/millions of records in memory. Deselected rows are recorded in `unselectedRows`, turning the header checkbox into an indeterminate state (`isIndeterminate: true`). Clicking select-all again clears all selections.
>   - **Virtual Scrolling Incompatibility & Override**: Virtual scrolling renders a continuous window without discrete pages. Therefore, when `virtualScroll: true`, `selectAllScope` automatically defaults to `'dataset'`. If `selectAllScope="page"` is explicitly set with `virtualScroll: true`, `KDatatable` logs a console warning and automatically overrides the scope to `'dataset'`.
>
> **Mobile Responsiveness**: The datatable container provides native horizontal scrolling with touch scrolling support (`-webkit-overflow-scrolling: touch`) and `white-space: nowrap` on cells to prevent columns from collapsing awkwardly on small screens. Below `768px`, the table footer automatically stacks vertically to keep bulk actions and pagination cleanly separated.

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#cell-[field]` | `{ row: any, value: any }` | Custom cell renderer |
| `#header-[field]`| `{ field: string }` | Custom header renderer |
