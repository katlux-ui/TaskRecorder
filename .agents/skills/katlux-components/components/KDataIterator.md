### `KDataIterator`
- **Purpose**: Flexible list iterator with support for custom row templates, pagination, and bulk actions.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data engine |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `visibleFields` | `string[]` | `null` | Array of keys to expose |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `v-model:search` / `search` | `string` | `''` | Search string with two-way binding |
| `v-model:page` / `v-model:currentPage` / `page` | `number` | `1` | Current page with two-way binding |
| `v-model:itemsPerPage` / `v-model:pageSize` / `itemsPerPage` | `number` | `10` | Items per page with two-way binding |
| `v-model:selectedRows` / `selectedRows` | `any[]` | `[]` | Selected rows array with two-way binding |
| `v-model:selectAll` / `selectAll` | `boolean` | `false` | Select-all boolean state with two-way binding |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:page` | `(page: number)` | Emitted when page changes |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:itemsPerPage`| `(size: number)` | Emitted when page size changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@update:search` | `(search: string)` | Emitted when search changes |
| `@update:selectedRows`| `(rows: any[])` | Emitted when selection changes |
| `@update:selectAll` | `(all: boolean)` | Emitted when selectAll toggles |

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#row` | `{ row: any, rowActions: any[] }` | Custom template for each data item |

---

## 2.4. Trees & Navigation
