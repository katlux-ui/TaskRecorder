### `KDatePicker` / `KHourPicker` / `KDateTimePicker`
- **Common Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `any` | `undefined` | Primary value binding |
| `v-model:day` | `any` | `undefined` | Alias for `v-model` (Date/Time) |
| `v-model:isOpen` | `boolean` | `false` | Controls dropdown visibility |
| `format` | `string` | *Varies* | Display and mask format |
| `showClear` | `boolean` | `false` | Show clear icon in the textbox |
| `placeholder` | `string` | `''` | Placeholder text |
| `disabled` | `boolean` | `false` | Disable interactions |
| `markedDays`| `IMarkedDay[]` | `[]` | Event dots on calendar |
| `definedDays`| `IDefinedDay[]`| `[]` | Styling for specific days |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |

- **Component Specific Props**:
| Component | Prop | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `KDatePicker` | `v-model:day` | `any` | `undefined` | Alias for `v-model` |
| `KHourPicker` | `step` | `number` | `30` | Minute selection interval |
| `KHourPicker` | `startHour` | `string` | `'00:00'` | Earliest selectable time |
| `KHourPicker` | `endHour` | `string` | `undefined` | Latest selectable time |
| `KDateTimePicker` | `timeFormat` | `string` | `'HH:mm'` | Internal time list format |
| `KDateTimePicker` | `timeStep` | `number` | `30` | Minute selection interval |
