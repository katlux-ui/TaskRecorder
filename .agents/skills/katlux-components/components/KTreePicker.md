### `KTreePicker`
- **Purpose**: Dropdown component containing a searchable `KTree`.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `any` | `null` | Selected node(s) |
| `v-model:isOptionsOpen` | `boolean` | `false` | Controls the visibility of the dropdown |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live search text with two-way binding |
| `v-model:expandedNodes` / `expandedNodes` | `(string \| number)[]` | `[]` | Expanded node IDs with two-way binding |
| `dataProvider` | `ADataProvider` | **Required** | Tree data provider |
| `labelField` | `string` | **Required** | Field to display as label |
| `valueField` | `string` | `null` | Optional. Field to bind v-model with (primitive). Falls back to `idKey`. |
| `placeholder` | `string` | `'Select...'` | Input placeholder text |
| `disabled` | `boolean` | `false` | Disable interactions |
| `idKey` | `string` | `'id'` | Unique ID field |
| `parentKey` | `string` | `'parentId'` | Parent reference field |
| `iconField` | `string` | `undefined` | Field for node icon name |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `searchbox` | `boolean` | `false` | Enable live search |
| `searchPlaceholder` | `string` | `'Search...'` | Placeholder for the search input |
| `closeOnSelect` | `boolean` | `true` | Auto-close dropdown |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below the picker |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `value: any` | Emitted when selected node changes |
| `@update:isOptionsOpen` | `open: boolean` | Emitted when dropdown opens/closes |
| `@update:searchtext` | `text: string` | Emitted when search changes (`v-model:searchtext`) |
| `@update:expandedNodes` | `nodes: (string \| number)[]` | Emitted when expansion changes (`v-model:expandedNodes`) |
| `@change` | `node: any` | Emitted on selection change |
- **Slots**: Forwards all slots to its internal `KTree` (e.g., `#item`, `#default`).
