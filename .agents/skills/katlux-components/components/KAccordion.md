### `KAccordion` / `KAccordionItem`
- **Purpose**: Collapsible content sections with two-way data binding (`v-model`) support.
- **KAccordion Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `string \| string[] \| number \| number[]` | `undefined` | ID or array of IDs of active open panel(s) with two-way binding |
| `multiOpen` | `boolean` | `false` | Allow multiple items open simultaneously |
- **KAccordion Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(value: string \| string[] \| number \| number[])` | Emitted when open panel ID(s) change |
| `@change` | `(value: string \| string[] \| number \| number[])` | Emitted when open panel ID(s) change |
- **KAccordionItem Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string \| number` | auto index | Identifier matching `v-model` |
| `title` | `string` | **Required** | Header text |
| `isOpen` | `boolean` | `false` | Initial expansion state (uncontrolled mode) |
- **Slots**: `default` (Content inside the item).
- **Example Usage (Pug)**:
```pug
KAccordion(v-model="activeSection")
  KAccordionItem(id="general" title="General Settings")
    p Settings content
  KAccordionItem(id="security" title="Security")
    p Security content
```
