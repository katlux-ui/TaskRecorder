### `KTreeView`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Must be a Tree provider |
| `columns` | `ITreeViewColumn[]`| **Required** | Column definitions |
| `treeColumnIndex` | `number` | `0` | Which column gets the expander |
| `idKey` | `string` | `'id'` | Unique ID field |
| `parentKey` | `string` | `'parentId'` | Parent reference field |
| `expandedByDefault`| `boolean` | `false` | Whether branch nodes are expanded by default |
| `v-model:expandedNodes` / `expandedNodes` | `(string \| number)[]` | `[]` | Array of expanded node IDs with two-way binding |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action menu |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `selectedRows` | `any[]` | `[]` | Currently selected rows (supports `v-model:selectedRows`) |
| `selectAll` | `boolean` | `false` | Header select-all state (supports `v-model:selectAll`) |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `selectable` | `boolean` | `false` | Enable node clicking for selection |
| `searchtext` | `string` | `''` | Live filtering text |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:expandedNodes` | `value: (string \| number)[]` | Emitted when node expansion changes (`v-model:expandedNodes`) |
| `@update:selectedRows` | `value: any[]` | Emitted when row selection changes (`v-model:selectedRows`) |
| `@update:selectAll` | `value: boolean` | Emitted when select-all state toggles (`v-model:selectAll`) |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#cell-[field]` | `{ row: any, field: string, value: any }` | Custom cell renderer for a column |
| `#header-[field]` | `{ field: string }` | Custom header renderer for a column |
