### `KCombobox`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `dataProvider` | `ADataProvider` | **Required** | Data source |
| `labelField` | `string` | **Required** | Field to display as label |
| `valueField` | `string` | `null` | Optional. Field to bind v-model with (primitive) |
| `v-model` | `any` | `null` | Selected item(s) (Object or Primitive if valueField is set) |
| `v-model:isOptionsOpen` | `boolean` | `undefined` | Controls dropdown visibility externally |
| `multiSelect` | `boolean` | `false` | Allow multiple selections |
| `searchbox` | `boolean` | `false` | Enable live search |
| `searchPlaceholder` | `string` | `'Search...'` | Placeholder for the search input |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live search input text with two-way binding |
| `closeOnSelect` | `boolean` | `false` | Auto-close dropdown on selection |
| `maxSelectedDisplay`| `number \| string \| boolean` | `false` | Max items to show in chip format (useful in `multiSelect` to limit chip layout growth and prevent UI overflow; displays `+N` for overflow items) |
| `disabled` | `boolean` | `false` | Disable interaction |
| `placeholder` | `string` | `'select'` | Ghost text |
| `visibleFields` | `string[]` | `null` | Fields to display in dropdown |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |
| `virtualScroll` | `boolean` | `true` | Enables virtual DOM windowing and virtual pagination on scroll |
| `itemHeight` | `number` | `40` | Fixed height in pixels for each option item during virtual scrolling |
| `buffer` | `number` | `5` | Number of extra buffered items rendered outside visible viewport |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(val: any)` | Emitted when selection changes |
| `@update:isOptionsOpen` | `(open: boolean)` | Emitted when dropdown visibility changes |
| `@update:searchtext` | `(text: string)` | Emitted when search input changes (`v-model:searchtext`) |
| `@scroll-state-change` | `(state: IVirtualScrollState)` | Emitted when virtual scroll window updates (`{ startIndex, endIndex, visibleCount, totalCount, scrollTop }`) |
| `@change` | `(val: any)` | Emitted on option selection |
- **Exposed Properties (via `ref`)**:
| Property | Type | Description |
| --- | --- | --- |
| `virtualScrollState` | `ComputedRef<IVirtualScrollState>` | Active windowing indices and scroll offset for virtual state tracking/Pinia persistence |

> [!TIP]
> **Virtual Scrolling & Virtual Pagination**: `KCombobox` automatically handles pagination when bound to a paginated `ADataProvider` (`pageSize > 0`). As the user scrolls down the dropdown list, nearing the bottom automatically triggers `dataProvider.setCurrentPage(currentPage + 1)` and appends the incoming page to the option list seamlessly. Only visible items (plus buffer) are rendered in the DOM, keeping DOM node count minimal and scrolling at 60fps even with thousands of items. Searching via `searchbox` resets pagination to page 1 automatically.
