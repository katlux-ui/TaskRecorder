### `KModal`
- **Purpose**: Centered overlay dialog supporting both two-way `v-model` visibility and programmatic template ref controls.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `boolean` | `false` | Controls dialog visibility with two-way data binding |
| `closeOnOutsideClick` | `boolean` | `true` | Whether to close when clicking the backdrop |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(opened: boolean)` | Emitted when modal visibility toggles |
- **Methods (Exposed via `ref`)**:
| Method | Params | Description |
| --- | --- | --- |
| `openModal()` | None | Sets `opened` to true |
| `closeModal()` | None | Sets `opened` to false |
- **Slots**:
| Slot | Description |
| --- | --- |
| `#header` | Title or custom header content |
| `#content` | Main body content |
| `#footer` | Action buttons (Confirm, Cancel, etc.) |
