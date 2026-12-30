# Index Page (`index.vue`)

The `index.vue` page acts as the central dashboard for the Task Recorder application. It combines a calendar view and an event list using the Katlux toolkit.

## Key Features

1. **Katlux Grid and Layout Components:** Utilizes `KGrid`, `KTabs`, and `KPanel` for structuring the application efficiently.
2. **Calendar View (`KCalendar`):** 
   - Displays a monthly view of tasks.
   - Highlights tasks on specific days (`markedDays`).
   - Supports custom recurring days styling (e.g. `definedDays` for weekends).
3. **Task Events Data (`KDatatable`):**
   - Renders task data bound to a `CFlatClientDataProvider`.
   - Incorporates real-time text filtering for task search.
   - Designed to handle up to 5,000,000 generated items in memory using a shallow ref strategy (defaulting to 100,000 in the generator modal).
4. **Modals (`KModal`):**
   - **Add Task:** A modal integrating `KDatePicker` for adding new single or recurring tasks.
   - **Task Details:** Displays specific task content securely.
   - **Multiple Tasks:** Handles cases where a single calendar date contains multiple task items, letting the user select which task they want to view.

## Performance Optimization

The component is highly optimized using `shallowRef` and `Object.freeze` to handle large payloads of mocked events (such as 1,000,000 auto-generated events during initialization) without running into Vue reactivity bottlenecks.
