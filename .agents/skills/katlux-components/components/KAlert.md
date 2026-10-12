### `KAlert`
- **Purpose**: Informational and feedback banner component supporting 4 semantic states, two-way visibility binding (`v-model`), and dismissible controls.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `boolean` | `true` | Controls alert visibility with two-way data binding |
| `type` | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` | Semantic color variant and default icon |
| `title` | `string` | `undefined` | Optional title header |
| `dismissible` | `boolean` | `false` | When true, renders a dismiss button |
| `icon` | `string` | `undefined` | Custom icon name overriding default type icon |
| `hideIcon` | `boolean` | `false` | When true, suppresses leading icon |
- **Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(value: boolean)` | Emitted when alert visibility changes (e.g. dismissed) |
| `@dismiss` | `()` | Emitted after the dismiss button is clicked |
- **Slots**: `default` (alert body content).
- **Example**:
  ```pug
  KAlert(v-model="showAlert" type="warning" title="Warning" :dismissible="true" @dismiss="onAlertDismiss")
    span Your session is about to expire.
  ```
