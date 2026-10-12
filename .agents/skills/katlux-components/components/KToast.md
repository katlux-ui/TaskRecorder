### `KToast`
- **Purpose**: Temporary notification or informative message that can auto-hide.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | Controls visibility |
| `text` | `string` | `''` | Message content |
| `title` | `string` | `''` | Optional header/title |
| `timeout` | `number` | `3000` | Auto-hide delay (ms). 0 to disable. |
| `teleport` | `boolean` | `false` | Teleport to body (fixed top-right) |
| `type` | `string` | `'info'` | `'primary'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'error'`, `'default'` |
| `pauseOnHover` | `boolean` | `true` | Pauses the auto-dismiss timer while hovered |
- **Slots**: `default` (overrides `text` prop).
- **Events**: `@close`, `@update:modelValue`.
