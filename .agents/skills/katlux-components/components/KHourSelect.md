### `KHourSelect`
- **Purpose**: Scrollable time-slot picker (non-dropdown, inline list).
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `string` | `''` | Selected time value |
| `step` | `number` | `30` | Minute interval between time slots |
| `format` | `string` | `'HH:mm'` | Display format. Tokens: `HH` (24h), `hh` (12h), `mm` (minutes), `A` (AM/PM), `a` (am/pm) |
| `startHour` | `string` | `'00:00'` | Earliest time slot |
| `endHour` | `string` | `undefined` | Latest time slot (defaults to one step before midnight) |
