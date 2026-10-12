### `KTabs` / `KTabItem`
- **Purpose**: Tabbed navigation container with built-in two-way binding support.
- **KTabs Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `number \| string` | `undefined` | Active tab value, name, title, or 0-based numeric index with two-way binding |
| `v-model:activeTab` / `activeTab` | `number \| string` | `undefined` | Alternative explicit named property for two-way binding |
- **KTabs Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(val: number \| string)` | Fired when active tab changes (for `v-model`) |
| `@update:activeTab` | `(val: number \| string)` | Fired when active tab changes (for `v-model:activeTab`) |
| `@change` | `(val: number \| string)` | Fired whenever active tab is toggled |
- **KTabItem Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **Required** | Tab button label |
| `isOpen` | `boolean` | `false` | If true, this tab is active by default in uncontrolled mode |
| `value` | `string \| number` | `undefined` | Custom identifier emitted when selected |
| `name` | `string` | `undefined` | Optional name identifier for matching |
- **Slots**: `default` (Content shown when tab is active).
- **Keyboard Navigation & WAI-ARIA**:
  - Compliant with the **WAI-ARIA Tablist Pattern**. `ArrowRight` / `ArrowLeft` cyclically shift active tab. `Home` / `End` jump to first/last tab.
- **Example Usage (Pug)**:
```pug
KTabs(v-model="activeTab")
  KTabItem(title="Profile" value="profile")
    p Profile content
  KTabItem(title="Settings" value="settings")
    p Settings content
```
