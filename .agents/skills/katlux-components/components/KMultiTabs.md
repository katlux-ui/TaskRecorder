### `KMultiTabs` / `MultiTabs`
- **Purpose**: Manage complex layouts involving multiple tabs and vertical split screens dynamically.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `KMultiTabsGroup[]` | **Required** | The active groupings of tabs. Each group represents a vertical split pane. |
- **Methods (Exposed via `ref`)**:
| Method | Params | Description |
| --- | --- | --- |
| `addTab(tab, groupId?)` | `(tab: KMultiTabsTab, groupId?: string)` | Opens a new tab within the specified group (or defaults to the first group). |
| `splitScreen(initialTab?)` | `(initialTab?: KMultiTabsTab)` | Creates a new vertical pane to the right, optionally initializing it with a tab. |
| `closeSplit(groupId)` | `(groupId: string)` | Closes the specified split screen pane. |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#tab-[id]` | `{ tab: KMultiTabsTab }` | Render custom content for a specific tab by its ID. |
| `#empty` | `{ group: KMultiTabsGroup }` | Fallback content shown in a pane when it contains no tabs. |
- **Associated Types**:
  - **`KMultiTabsGroup`** (alias: `MultiTabsGroup`): `{ id: string, tabs: KMultiTabsTab[] }`
  - **`KMultiTabsTab`** (alias: `MultiTabsTab`): `{ id: string, title: string, isOpen: boolean }`
