### `KPanel`
- **Purpose**: Content container with structured regions.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | Any string | Header title text |
| `type` | `string` | `'default'` | `'default'`, `'primary'`, `'danger'`, `'success'`, `'warning'`, `'info'` | Semantic color theme |
| `noGap` | `boolean` | `true` | `true`, `false` | Remove internal padding |
| `flexContent` | `boolean` | `false` | `true`, `false` | Make content area flex column |
| `scrollable` | `boolean` | `false` | `true`, `false` | Enable internal scrolling |
| `noBorder` | `boolean` | `false` | `true`, `false` | Hide panel border |
| `height` | `string` | `undefined` | Any CSS height | Fixed panel height |
- **Slots**:
| Slot | Description |
| --- | --- |
| `header` | Replaces title in header |
| `default` | Main body content |
| `footer` | Bottom action/info area |
