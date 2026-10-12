### `KTree`
- **Purpose**: Hierarchical data display with toggle, live search, full WAI-ARIA Tree View compliance, and high-performance virtual scrolling.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Must be a tree-capable provider (e.g. `CTreeClientDataProvider`) |
| `labelField` | `string` | `'name'` | Field to display as label |
| `iconField` | `string` | `'icon'` | Field for node icon name |
| `disabled` | `boolean` | `false` | Disable interactions |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `isNodeSelected`| `Function` | `() => false` | Custom selection logic handler |
| `selectable` | `boolean` | `false` | Enable node clicking for selection |
| `v-model` / `v-model:selectedNode` / `selectedNode` | `any` | `null` | Selected node with two-way binding |
| `v-model:expandedNodes` / `expandedNodes` | `Set<string \| number> \| (string \| number)[]` | `undefined` | Expanded node IDs with two-way binding |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live filtering search text with two-way binding |
| `virtualScroll` | `boolean` | `false` | Enable virtual windowing for massive hierarchies (5,000+ nodes) |
| `itemHeight` | `number` | `32` | Height of each tree node in pixels when virtualized |
| `viewportHeight` | `number` | `400` | Viewport container height in pixels when virtualized |
| `buffer` | `number` | `5` | Buffer rows rendered above and below virtual viewport |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `node: any` | Emitted when selected node changes (`v-model`) |
| `@update:selectedNode` | `node: any` | Emitted when selected node changes (`v-model:selectedNode`) |
| `@select` | `node: any` | Emitted when a node is selected / clicked |
| `@node-click` | `node: any` | Emitted when a node is clicked |
| `@node-toggle` | `nodeId: string \| number` | Emitted when a node's chevron is toggled |
| `@update:expandedNodes`| `nodes: Set<string \| number> \| (string \| number)[]` | Emitted when expansion state changes (`v-model:expandedNodes`) |
| `@update:searchtext` | `text: string` | Emitted when search text changes (`v-model:searchtext`) |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#node` | `{ node: ITreeNode, data: any }` | Top-priority slot for custom node content |
| `#item` | `{ node: ITreeNode, data: any }` | Custom content for node (falls back to `#node`) |
| `#default` | `{ node: ITreeNode, data: any }` | Fallback for `#item` slot |
- **WAI-ARIA Tree View Keyboard Accessibility**:
  - `ArrowRight`: On a closed parent, expands the node without moving focus. On an open parent, moves focus to the first child. On a leaf node, does nothing.
  - `ArrowLeft`: On an open parent, collapses the node without moving focus. On a child node or closed node, moves focus to its parent node.
  - `ArrowDown`: Moves focus to the next visible node.
  - `ArrowUp`: Moves focus to the previous visible node.
  - `Home`: Moves focus to the first visible node in the tree.
  - `End`: Moves focus to the last visible node in the tree (automatically scrolls virtual viewport).
  - `Enter` / `Space`: Selects or toggles the focused node.
  - **Roving Tabindex**: Exactly one `treeitem` has `tabindex="0"`; all other treeitems have `tabindex="-1"`. Inner virtual scroll container has no double tab stops.
  - **ARIA Hierarchy**: In standard mode, children are enclosed in `.tree-node-group[role="group"]`. In virtual mode, flat treeitems are decorated with `aria-level`, `aria-setsize`, and `aria-posinset`.
