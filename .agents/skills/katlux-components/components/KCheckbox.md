### `KCheckbox` / `KRadiobox`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `any` | `null` | Binding state |
| `label` | `string` | `''` | Label text |
| `value` | `any` | `undefined` | Value when selected |
| `disabled` | `boolean` | `false` | Disable input |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `label` | None | Custom content for the checkbox label (overrides the `label` prop) |
| `default` | None | Fallback for the label area |
