### `KProductList`
- **Purpose**: Paginated, responsive product catalog display supporting grid and list layouts, item actions, skeleton loading, and two-way pagination synchronization.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data provider delivering product items |
| `layout` | `'grid' \| 'list'` | `'grid'` | Display mode: grid or list |
| `gridColumns` | `number \| string` | `4` | Number of columns in grid layout |
| `gap` | `string` | `'1rem'` | CSS gap between product cards |
| `locale` | `string` | `undefined` | Locale for currency/text formatting |
| `emptyText` | `string` | `undefined` | Custom empty state message |
| `rowActions` | `KProductRowAction[]`| `[]` | Action buttons (e.g. Add to Cart, Quick View) |
| `v-model:currentPage` / `currentPage` | `number` | `undefined` | Active page with two-way binding |
| `v-model:pageSize` / `pageSize` | `number` | `undefined` | Page size with two-way binding |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@page-change` | `(page: number)` | Emitted on page transition |

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#default` | `{ item: KProductItemData, index: number }` | Custom card template (replaces `KProductListItem`) |
| `#loading` | `{ loading: boolean }` | Custom loading skeleton state |
| `#empty` | None | Custom empty results view |

---

## 2.8. Chart Block Components (`@katlux/block-charts`)

Pre-built, responsive SVG charting components supporting animation, zoom, pan, tooltips, legends, and direct data provider integration.

> [!IMPORTANT]
> **DataProviders with Charts (Single-Page Architecture & Full Data Access)**:
> Server-side DataProviders (`CFlatServerDataProvider`, `CAPIFlatServerDataProvider`) intentionally draw **one page at a time** (`pageData`). This deliberate architecture supports future developments such as chart-level pagination, deep interactive zooming in/out, and virtual windowing over massive time-series/scatter datasets.
> - **Full Dataset Plotting**: To render the entire unpaginated dataset in a chart, developers should:
>   1. Configure `pageSize: -1` on the DataProvider (e.g. `new CAPIFlatClientDataProvider({ pageSize: -1 })`), OR
>   2. Use client-side DataProviders (`CFlatClientDataProvider`) loaded with complete rows.
> - **Paginated / Windowed Plotting**: For paginated or segmented charts, adjust `pageSize` to the desired window size (e.g. `pageSize: 50` or `pageSize: 100`).
