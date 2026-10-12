### `KBulkActions`
- **Purpose**: Container for performing operations on multiple selected rows.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bulkActions` | `IKDatatableAction[]` | **Required** | Defined actions |
| `selectedRows` | `any[]` | **Required** | Current selection array |
| `selectAll` | `boolean` | `false` | Global dataset selection flag |
| `unselectedRows` | `any[]` | `[]` | Excluded rows when selectAll is true in dataset scope |
| `filter` | `any` | `undefined` | Active data provider filter to pass to bulk action callbacks |
| `idKey` | `string` | `'id'` | Unique identifier field for row key extraction |

- **Feature — Interchangeable Row & Bulk Actions & Rich Context**:
  `IKDatatableAction` definitions are interchangeable between row-level actions and bulk actions. When invoked via `KBulkActions`, the callback receives `(payload, selectAll, filter)` where `payload` is the array of applicable rows, augmented with context properties `isAllSelected`, `selectedRows`, `selectedRowKeys`, `unselectedRows`, `unselectedRowKeys`, and `filter`.

---

## 2.6. Customizing with Scoped Slots (Pug Examples)
Many components expose data to their slots using scoped variables.
