---
name: katlux-components
description: Complete Katlux UI component API index. Links to atomic component documentation files with full props, slots, events, and usage examples. Use this index to locate components and read only the atomic specification needed.
---

# Katlux Component Library Master Index

> **Atomic Architecture**: Each component has its own dedicated, lightweight specification file under [`components/`](components/). To minimize token consumption and avoid context bloat, read **only** the atomic component spec file required for your task.

---

## 1. Layout & Structure

| Component | Description | Key Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `KLayout` | Root responsive application shell | Dynamic header, sidebar, footer, brand bar, and page slots | [KLayout.md](components/KLayout.md) |
| `KGrid` | Flexbox/CSS grid layout container | Responsive columns, alignment, gaps, wrapping | [KGrid.md](components/KGrid.md) |
| `KPanel` | Bordered card/surface container | Header, body, footer, collapsibility, elevation | [KPanel.md](components/KPanel.md) |
| `KAccordion` | Collapsible accordion sections | Single or multi-expand modes, animated transitions | [KAccordion.md](components/KAccordion.md) |
| `KTabs` / `KTabItem` | WAI-ARIA tab navigation bar | Keyboard navigation, active indicator, customizable tab headers | [KTabs.md](components/KTabs.md) |
| `KMultiTabs` / `MultiTabs` | Multi-pane split screen workspace | Dynamic vertical panes, tab grouping, pane closure | [KMultiTabs.md](components/KMultiTabs.md) |

---

## 2. Form & Input Components

| Component | Description | Key Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `KButton` | Interactive action button | Variants (`primary`, `secondary`, `danger`), loading spinner, icon slot | [KButton.md](components/KButton.md) |
| `KTextbox` / `KTextarea` | Text and multiline input fields | Two-way binding, clear button, icon prefixes/suffixes, validation states | [KTextbox.md](components/KTextbox.md) |
| `KCheckbox` / `KRadiobox` | Boolean and radio selection controls | Indeterminate state, custom labels, group binding | [KCheckbox.md](components/KCheckbox.md) |
| `KSlider` | Numeric range and value sliders | Single and dual-handle range mode, step increments | [KSlider.md](components/KSlider.md) |
| `KMaskTextbox` | Formatted input with character masks | Phone numbers, credit cards, dates, custom regex masks | [KMaskTextbox.md](components/KMaskTextbox.md) |
| `KCombobox` | Searchable autocomplete select | Virtual scrolling for 10k items, single/multi-select, tags | [KCombobox.md](components/KCombobox.md) |
| `KCompositeInput` | Coupled dropdown + text input | Currency + amount, country code + phone, unit + quantity | [KCompositeInput.md](components/KCompositeInput.md) |
| `KDropdown` | Floating action menu | Trigger element, item list, icons, keyboard navigation | [KDropdown.md](components/KDropdown.md) |
| `KDatePicker` | Interactive calendar picker | Single date, date-time, marked/defined days | [KDatePicker.md](components/KDatePicker.md) |
| `KHourSelect` | Time and hour selection dropdown | 12/24-hour formats, minute intervals | [KHourSelect.md](components/KHourSelect.md) |

### Validation & Customization References
- [Form Validation Architecture](components/form-validation.md): Universal validation props, semantic error states (`--danger-500`), and rules.
- [Calendar Customization](components/calendar-customization.md): `markedDays` and `definedDays` architecture for `KCalendar` and `KDatePicker`.

---

## 3. Data Display & Tables

| Component | Description | Key Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `KDatatable` | Enterprise data table | Headless DataProvider binding, multi-page selection, virtual scroll, sorting, filtering, bulk actions | [KDatatable.md](components/KDatatable.md) |
| `KCalendar` | Full-month calendar view | Marked dates, defined range restrictions, cell slots, day click events | [KCalendar.md](components/KCalendar.md) |
| `KGantt` | Project schedule / Gantt chart | Timeline bars, virtual scrolling, dependency rendering, zoom levels | [KGantt.md](components/KGantt.md) |
| `KPagination` | Standalone pagination controller | Two-way sync with DataProviders, page jump, size selector | [KPagination.md](components/KPagination.md) |
| `KDataIterator` | Headless data repeater / card grid | Slot-based item rendering with DataProvider pagination/sorting | [KDataIterator.md](components/KDataIterator.md) |
| `KTreeView` | Hierarchical tree navigation | Recursive node display, selection, expand/collapse | [KTreeView.md](components/KTreeView.md) |
| `KTree` | High-performance enterprise tree | Deep virtualization (50k nodes), multi-select, drag-drop | [KTree.md](components/KTree.md) |
| `KTreePicker` | Dropdown tree picker | Hierarchical category selection in input popover | [KTreePicker.md](components/KTreePicker.md) |
| `KContextMenu` | Right-click contextual menu | Mouse position tracking, keyboard dismiss, submenus | [KContextMenu.md](components/KContextMenu.md) |

### Display Customization Guides
- [Datatable Cell Customization](components/datatable-customization.md): Scoped cell slots (`#cell-[field]`), header slots, row actions.
- [Tree Item Customization](components/tree-customization.md): Custom node renderers and expansion toggles.

---

## 4. Feedback, Overlays & Utilities

| Component | Description | Key Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `KModal` | Centered dialog overlay | Two-way `v-model` visibility, header/footer slots, backdrop dismissal | [KModal.md](components/KModal.md) |
| `KLoader` | Loading spinners & progress | Configurable size, preset color tokens | [KLoader.md](components/KLoader.md) |
| `KTooltip` | Hover/focus floating tooltip | Placement options, arrow pointer, delay | [KTooltip.md](components/KTooltip.md) |
| `KAlert` | Inline notification banner | Severity types (`info`, `success`, `warning`, `danger`), dismissible | [KAlert.md](components/KAlert.md) |
| `KToast` / `useToast()` | Global toast notification queue | Auto-dismiss TTL, programmatic trigger, queue management | [KToast.md](components/KToast.md) / [useToast.md](components/useToast.md) |
| `KIcon` | Inline SVG icon renderer | Preset SVG catalog lookup by name, size/color tokens | [KIcon.md](components/KIcon.md) |

---

## 5. E-Commerce & Action Blocks

| Component | Description | Key Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `KBulkActions` | Batch operation floating toolbar | Selection count, action buttons, dropdown actions, responsive mobile sheet | [KBulkActions.md](components/KBulkActions.md) |
| `KProductList` | Product catalog grid / list | Cart additions, pricing formatters, responsive layout | [KProductList.md](components/KProductList.md) |

---

## 6. Visual Chart Blocks

| Component | Description | Key Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `KLineChart` | SVG line & curve chart | Multi-series, tooltips, responsive SVG viewBox | [KLineChart.md](components/KLineChart.md) |
| `KAreaChart` | Gradient filled area chart | Stacked or overlay area fills, interactive hover | [KAreaChart.md](components/KAreaChart.md) |
| `KBarChart` | Column / bar chart | Vertical/horizontal bars, grouped series | [KBarChart.md](components/KBarChart.md) |
| `KPieChart` | Donut / pie chart | Segment percentages, legend, center text | [KPieChart.md](components/KPieChart.md) |
| `KScatterChart` | 2D coordinate plot | Point clusters, custom coordinate scaling | [KScatterChart.md](components/KScatterChart.md) |
| `KHeatMap` | Activity & matrix heatmap | Color intensity scaling, day-of-week matrices | [KHeatMap.md](components/KHeatMap.md) |

---

## 7. Directives & Semantic Classes

| Topic | Description | Link |
| :--- | :--- | :--- |
| `v-click-outside` | Vue directive to detect clicks outside an element | [directives.md](components/directives.md) |
| Validation Classes | Semantic form classes (`.is-invalid`, `.is-valid`, error text) | [validation-directives.md](components/validation-directives.md) |
