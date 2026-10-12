### 2.2.1 Unified Calendar Customization Props (`markedDays` & `definedDays`)
All calendar-based components (`KCalendar`, `KDatePicker`, and `KDateTimePicker`) share a unified prop interface:
- **`markedDays`**: `IMarkedDay[]` *(default: `[]`)* — Highlighting specific dates with dots/badges.
- **`definedDays`**: `IDefinedDay[]` *(default: `[]`)* — Applying custom styles (e.g., coloring weekends) or disabling specific dates.

*(Note: `KHourPicker` is a time-only selector and does not accept calendar day props).*
