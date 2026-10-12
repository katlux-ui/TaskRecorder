### `KTextbox` / `KTextarea`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `string` | `''` | Input binding |
| `type` | `string` | `'text'` | Input type (`text`, `password`, `email`, etc.) |
| `placeholder` | `string` | `''` | Ghost text |
| `showClear` | `boolean` | `false` | (**Textbox only**) Show clear icon |
| `disabled` | `boolean` | `false` | Disable interactions |
| `readonly` | `boolean` | `false` | Make input read-only |
| `maxlength` | `number` | `undefined` | Character count limit |
| `rows` | `number` | `4` | (**Textarea only**) Initial height |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |
