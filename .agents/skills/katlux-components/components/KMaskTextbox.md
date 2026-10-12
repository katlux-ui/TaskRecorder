### `KMaskTextbox`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `string` | `''` | Note: v-model emits the **RAW** (unmasked) value |
| `mask` | `string` | **Required** | Pattern (e.g., `'99/99/9999'`) |
| `placeholder` | `string` | `''` | Ghost text |
| `showClear` | `boolean` | `false` | Toggle clear icon |
| `disabled` | `boolean` | `false` | Disable interactions |
| `readonly` | `boolean` | `false` | Make input read-only |
- **Mask Tokens**: `9` (Digit), `A` (Alpha Upper), `a` (Alpha Lower), `L` (Alpha), `*` (Alphanumeric).
