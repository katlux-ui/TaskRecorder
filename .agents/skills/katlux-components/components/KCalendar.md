### `KCalendar`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `Date \| string` | `undefined` | Selected date with two-way data binding |
| `v-model:selectedDay` / `selectedDay` | `Date \| string` | `null` | Selected date (legacy two-way binding) |
| `view` | `string` | `'month'` | `'month'` or `'week'` |
| `viewCount` | `number` | `1` | Number of months/weeks shown |
| `day` | `Date \| string`| `new Date()` | Active focus date |
| `markedDays` | `IMarkedDay[]` | `[]` | Events/Dots config |
| `definedDays` | `IDefinedDay[]` | `[]` | Styling for specific days |
- **Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(date: Date \| string)` | Emitted when selected date changes (for `v-model`) |
| `@update:selectedDay` | `(date: Date \| string)` | Emitted when selected date changes (for `v-model:selectedDay`) |
| `@dayClicked` | `(date: Date, marked: IMarkedDay[])` | Emitted when a calendar day is clicked |
