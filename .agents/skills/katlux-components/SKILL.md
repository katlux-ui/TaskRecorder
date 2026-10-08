---
name: katlux-components
description: Complete Katlux UI component API reference covering all props, slots, events, and usage examples. Covers layout containers, form inputs, data display, trees, navigation, feedback utilities, chart blocks, eCommerce blocks, and directives. Use this skill for any task involving Katlux Vue components.
---

# Katlux Toolkit: Component Reference

## 2.1. Layout & Containers

### `KLayout`
- **Purpose**: Unified, slot-driven top-level application layout container. Adapts automatically based on slot presence (`header`, `aside`, `main`, `footer`) and dynamically forwards all slots to preset implementations.
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `header` | None | Top application header, navigation bar, and branding |
| `aside` | None | Sidebar / navigation tree / contextual drawer. When omitted, aside column collapses automatically and `main` expands to 100% width |
| `main` | None | Main application content area. If `#main` is not explicitly named, the default slot falls back here |
| `footer` | None | Application footer, status bar, and legal notices |
| `[custom]` | Dynamic | Any custom slot (`toolbar`, `statusbar`, `banner`, etc.) dynamically forwarded to preset components |
- **Presence-Based Adaptation**:
  No `variant` prop is needed. When `#aside` is not passed (e.g. checkout, login, or canvas view), `KLayout` automatically collapses the aside grid column and expands `#main` to full width.
- **Example Usage (Pug)**:
```pug
// Standard App Layout
KLayout
  template(#header)
    AppHeader
  template(#aside)
    TreeNavigation
  template(#main)
    NuxtPage
  template(#footer)
    AppFooter

// Checkout / Full-Width (omitting #aside)
KLayout
  template(#header)
    CheckoutHeader
  template(#main)
    CheckoutForm
  template(#footer)
    CheckoutFooter
```

### `KGrid`
- **Purpose**: Flexbox-based layout container.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `direction` | `string` | `'row'` | `'row'`, `'column'` | Flex direction |
| `wrap` | `string` | `'wrap'` | `'wrap'`, `'nowrap'` | Flex wrap |
| `flexChild` | `boolean` | `false` | `true`, `false` | Apply flex: 1 to child |
| `align` | `string` | `'start'` | `'start'`, `'center'`, `'end'`, `'stretch'`, `'baseline'` | Align items |
| `justify` | `string` | `'start'` | `'start'`, `'center'`, `'end'`, `'space-between'`, `'around'`, `'evenly'` | Justify content |
| `noGap` | `boolean` | `false` | `true`, `false` | Remove default grid gaps |
| `gap` | `string` | `'1rem'` | Any CSS gap value | Custom gap between items |
| `columns` | `number \| string` | `undefined` | e.g. `4` or `'repeat(12, 1fr)'` | Grid columns layout |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `default` | None | Primary content grid items |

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

### `KAccordion` / `KAccordionItem`
- **Purpose**: Collapsible content sections with two-way data binding (`v-model`) support.
- **KAccordion Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `string \| string[] \| number \| number[]` | `undefined` | ID or array of IDs of active open panel(s) with two-way binding |
| `multiOpen` | `boolean` | `false` | Allow multiple items open simultaneously |
- **KAccordion Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(value: string \| string[] \| number \| number[])` | Emitted when open panel ID(s) change |
| `@change` | `(value: string \| string[] \| number \| number[])` | Emitted when open panel ID(s) change |
- **KAccordionItem Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string \| number` | auto index | Identifier matching `v-model` |
| `title` | `string` | **Required** | Header text |
| `isOpen` | `boolean` | `false` | Initial expansion state (uncontrolled mode) |
- **Slots**: `default` (Content inside the item).
- **Example Usage (Pug)**:
```pug
KAccordion(v-model="activeSection")
  KAccordionItem(id="general" title="General Settings")
    p Settings content
  KAccordionItem(id="security" title="Security")
    p Security content
```

### `KTabs` / `KTabItem`
- **Purpose**: Tabbed navigation container with built-in two-way binding support.
- **KTabs Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` / `modelValue` | `number \| string` | `undefined` | Active tab value, name, title, or 0-based numeric index with two-way binding |
| `v-model:activeTab` / `activeTab` | `number \| string` | `undefined` | Alternative explicit named property for two-way binding |
- **KTabs Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(val: number \| string)` | Fired when active tab changes (for `v-model`) |
| `@update:activeTab` | `(val: number \| string)` | Fired when active tab changes (for `v-model:activeTab`) |
| `@change` | `(val: number \| string)` | Fired whenever active tab is toggled |
- **KTabItem Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **Required** | Tab button label |
| `isOpen` | `boolean` | `false` | If true, this tab is active by default in uncontrolled mode |
| `value` | `string \| number` | `undefined` | Custom identifier emitted when selected |
| `name` | `string` | `undefined` | Optional name identifier for matching |
- **Slots**: `default` (Content shown when tab is active).
- **Keyboard Navigation & WAI-ARIA**:
  - Compliant with the **WAI-ARIA Tablist Pattern**. `ArrowRight` / `ArrowLeft` cyclically shift active tab. `Home` / `End` jump to first/last tab.
- **Example Usage (Pug)**:
```pug
KTabs(v-model="activeTab")
  KTabItem(title="Profile" value="profile")
    p Profile content
  KTabItem(title="Settings" value="settings")
    p Settings content
```

### `MultiTabs`
- **Purpose**: Manage complex layouts involving multiple tabs and vertical split screens dynamically.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `MultiTabsGroup[]` | **Required** | The active groupings of tabs. Each group represents a vertical split pane. |
- **Methods (Exposed via `ref`)**:
| Method | Params | Description |
| --- | --- | --- |
| `addTab(tab, groupId?)` | `(tab: MultiTabsTab, groupId?: string)` | Opens a new tab within the specified group (or defaults to the first group). |
| `splitScreen(initialTab?)` | `(initialTab?: MultiTabsTab)` | Creates a new vertical pane to the right, optionally initializing it with a tab. |
| `closeSplit(groupId)` | `(groupId: string)` | Closes the specified split screen pane. |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#tab-[id]` | `{ tab: MultiTabsTab }` | Render custom content for a specific tab by its ID. |
| `#empty` | None | Fallback content shown in a pane when it contains no tabs. |
- **Associated Types**:
  - **`MultiTabsGroup`**: `{ id: string, tabs: MultiTabsTab[] }`
  - **`MultiTabsTab`**: `{ id: string, title: string, isOpen: boolean }`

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

### `KLoader`
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `loading` | `boolean` | `false` | `true`, `false` | Toggle visibility |
| `overlay` | `boolean` | `false` | `true`, `false` | Cover parent container |
| `size` | `string` | `'medium'` | `'small'`, `'medium'`, `'large'` | Spinner dimensions |

### `KTooltip`
- **Purpose**: Hover-activated informational overlay.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `text` | `string` | `''` | Any string | Plain text contents of the tooltip |
| `position` | `string` | `'top'` | `'top'`, `'bottom'`, `'left'`, `'right'` | Tooltip placement relative to the trigger element |
| `disabled` | `boolean` | `false` | `true`, `false` | Disable tooltip trigger |
- **Slots**: `default` (Trigger element), `content` (Optional custom tooltip text/markup).

---

## 2.2. Form & Input Components

### `KButton`
- **Props**:
| Prop | Type | Default | Accepted Values |
| --- | --- | --- | --- |
| `type` | `string` | `'default'` | `'default'`, `'primary'`, `'danger'`, `'success'`, `'warning'`, `'info'`, `'light'`, `'dark'` |
| `size` | `string` | `'medium'` | `'small'`, `'medium'`, `'large'` |
| `disabled` | `boolean` | `false` | Disables interaction |
| `loading` | `boolean` | `false` | Shows spinner and disables |
| `iconOnly` | `boolean` | `false` | Renders square 1:1 aspect-ratio icon button |
| `href` | `string` | `undefined` | Renders as `<a>` tag if provided |
- **Events**: `@click`
- **Slots**: `default` (Button label/content), `icon` (Optional custom icon slot, positioned inside the button or as icon-only content)

### `KTextbox` / `KTextarea`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `string` | `''` | Input binding |
| `type` | `string` | `'text'` | Input type (`text`, `password`, `email`, etc.) |
| `placeholder` | `string` | `''` | Ghost text |
| `showClear` | `boolean` | `false` | (**Textbox only**) Show clear icon |
| `disabled` | `boolean` | `false` | Disable interactions |
| `readonly` | `boolean` | `false` | Make input read-only |
| `maxlength` | `number` | `undefined` | Character count limit |
| `rows` | `number` | `4` | (**Textarea only**) Initial height |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |

### `KCheckbox` / `KRadiobox`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `any` | `null` | Binding state |
| `label` | `string` | `''` | Label text |
| `value` | `any` | `undefined` | Value when selected |
| `disabled` | `boolean` | `false` | Disable input |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `label` | None | Custom content for the checkbox label (overrides the `label` prop) |
| `default` | None | Fallback for the label area |

### `KSlider` / `KRangeSlider`
- **KSlider Props & Events**:
| Prop / Event | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Slider label |
| `v-model` / `modelValue` | `number` | `0` | Primary two-way binding value |
| `v-model:value` / `value` | `number` | `undefined` | Legacy two-way binding value |
| `min` | `number` | `0` | Minimum possible value |
| `max` | `number` | `100` | Maximum possible value |
| `step` | `number` | `1` | Increment step |
| `disabled` | `boolean` | `false` | Disables slider |
| `@update:modelValue` | `(val: number)` | - | Emitted when slider value changes |
| `@update:value` | `(val: number)` | - | Emitted when slider value changes |

- **KRangeSlider Props & Events**:
| Prop / Event | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Range slider label |
| `v-model` / `modelValue` | `[number, number] \| number[]` | `undefined` | Tuple `[min, max]` two-way binding both handles |
| `v-model:minValue` / `minValue` | `number` | `0` | Lower range handle bound |
| `v-model:maxValue` / `maxValue` | `number` | `100` | Upper range handle bound |
| `min` | `number` | `0` | Minimum possible value |
| `max` | `number` | `100` | Maximum possible value |
| `step` | `number` | `1` | Increment step |
| `disabled` | `boolean` | `false` | Disables range slider |
| `@update:modelValue` | `(val: [number, number])` | - | Emitted when either handle moves |
| `@update:minValue` | `(val: number)` | - | Emitted when lower handle moves |
| `@update:maxValue` | `(val: number)` | - | Emitted when upper handle moves |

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

### `KCombobox`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `dataProvider` | `ADataProvider` | **Required** | Data source |
| `labelField` | `string` | **Required** | Field to display as label |
| `valueField` | `string` | `null` | Optional. Field to bind v-model with (primitive) |
| `v-model` | `any` | `null` | Selected item(s) (Object or Primitive if valueField is set) |
| `v-model:isOptionsOpen` | `boolean` | `undefined` | Controls dropdown visibility externally |
| `multiSelect` | `boolean` | `false` | Allow multiple selections |
| `searchbox` | `boolean` | `false` | Enable live search |
| `searchPlaceholder` | `string` | `'Search...'` | Placeholder for the search input |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live search input text with two-way binding |
| `closeOnSelect` | `boolean` | `false` | Auto-close dropdown on selection |
| `maxSelectedDisplay`| `number \| string \| boolean` | `false` | Max items to show in chip format (useful in `multiSelect` to limit chip layout growth and prevent UI overflow; displays `+N` for overflow items) |
| `disabled` | `boolean` | `false` | Disable interaction |
| `placeholder` | `string` | `'select'` | Ghost text |
| `visibleFields` | `string[]` | `null` | Fields to display in dropdown |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |
| `virtualScroll` | `boolean` | `true` | Enables virtual DOM windowing and virtual pagination on scroll |
| `itemHeight` | `number` | `40` | Fixed height in pixels for each option item during virtual scrolling |
| `buffer` | `number` | `5` | Number of extra buffered items rendered outside visible viewport |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(val: any)` | Emitted when selection changes |
| `@update:isOptionsOpen` | `(open: boolean)` | Emitted when dropdown visibility changes |
| `@update:searchtext` | `(text: string)` | Emitted when search input changes (`v-model:searchtext`) |
| `@scroll-state-change` | `(state: IVirtualScrollState)` | Emitted when virtual scroll window updates (`{ startIndex, endIndex, visibleCount, totalCount, scrollTop }`) |
| `@change` | `(val: any)` | Emitted on option selection |
- **Exposed Properties (via `ref`)**:
| Property | Type | Description |
| --- | --- | --- |
| `virtualScrollState` | `ComputedRef<IVirtualScrollState>` | Active windowing indices and scroll offset for virtual state tracking/Pinia persistence |

> [!TIP]
> **Virtual Scrolling & Virtual Pagination**: `KCombobox` automatically handles pagination when bound to a paginated `ADataProvider` (`pageSize > 0`). As the user scrolls down the dropdown list, nearing the bottom automatically triggers `dataProvider.setCurrentPage(currentPage + 1)` and appends the incoming page to the option list seamlessly. Only visible items (plus buffer) are rendered in the DOM, keeping DOM node count minimal and scrolling at 60fps even with thousands of items. Searching via `searchbox` resets pagination to page 1 automatically.

### `KCompositeInput`
- **Purpose**: Combines a selection `KCombobox` with a secondary input element. Each selection item can define its own input component type and configuration via `inputConfig`, enabling use cases like contact type selectors, cascading comboboxes, and per-language inputs.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `selectionValue` | `any` | `null` | Current selection (e.g., language code) |
| `inputValue` | `any` | `''` | Input value for the active selection |
| `modelValue` | `ICompositeItem[]` | `[]` | Collection of active selection-value pairs |
| `dataProvider` | `ADataProvider` | **Required** | Data source for the selection combobox |
| `type` | `string` | `'textbox'` | Default input type: `'textbox'`, `'textarea'`, `'maskedtextbox'`, `'combobox'`, `'datepicker'`, `'datetimepicker'`, `'hourpicker'`. Can be overridden per-selection via `inputConfig`. |
| `selectionSide` | `string` | `'left'` | `'left'` or `'right'` |
| `inputType` | `string` | `'text'` | Default HTML input type (for `textbox` only). Per-selection `inputConfig.inputType` takes priority. |
| `mask` | `string` | `''` | Default mask pattern (for `maskedtextbox` only). Per-selection `inputConfig.mask` takes priority. |
| `labelField` | `string` | `'label'` | Combobox label field |
| `valueField` | `string` | `'value'` | Combobox value field |
| `placeholder` | `string` | `'Select...'` | Combobox placeholder |
| `inputPlaceholder`| `string` | `''` | Default main input placeholder. Per-selection `inputConfig.placeholder` takes priority. |
| `searchbox` | `boolean` | `false` | Enable searchbox for the selection combobox |
| `inputFormat` | `string` | `undefined` | Default format for date/time pickers. Per-selection `inputConfig.inputFormat` takes priority. |
| `showClear` | `boolean` | `false` | Default show clear icon. Per-selection `inputConfig.showClear` takes priority. |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `inputConfigField`| `string` | `'inputConfig'` | Field name on selection items that contains `ICompositeInputConfig` |
| `validateAll` | `boolean` | `false` | When false, only the active selection's input is validated. When true, all items are validated. |
| `singleValue` | `boolean` | `false` | When true, the component maintains a single unified input value instead of managing independent values per selection item. |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Global validation state. Per-selection `inputConfig.validation` takes priority. |
| `validationText`| `string` | `''` | Global validation message. Per-selection `inputConfig.validationText` takes priority. |

- **Per-Selection Config (`ICompositeInputConfig`)**: Each item in the `dataProvider` can include an `inputConfig` field (configurable via `inputConfigField` prop) with these properties:
| Property | Type | Description |
| --- | --- | --- |
| `type` | `CompositeInputType` | Input component to render (`'textbox'`, `'combobox'`, `'maskedtextbox'`, etc.) |
| `inputType` | `string` | HTML input type for textbox (`'email'`, `'tel'`, `'number'`, etc.) |
| `mask` | `string` | Mask pattern for maskedtextbox |
| `placeholder` | `string` | Input placeholder text |
| `showClear` | `boolean` | Show clear button |
| `inputDataProvider` | `ADataProvider` | For combobox type: separate data source for the secondary input |
| `inputLabelField` | `string` | For combobox type: label field for the secondary combobox |
| `inputValueField` | `string` | For combobox type: value field for the secondary combobox |
| `inputSearchbox` | `boolean` | For combobox type: enable searchbox |
| `inputFormat` | `string` | For date/time pickers: date or time format pattern |
| `validation` | `string` | Per-selection validation state |
| `validationText` | `string` | Per-selection validation message |

- **Config Resolution**: Per-item `inputConfig` → component-level props → defaults.
- **Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `update:selectionValue`| `any` | Fired when the active selection changes |
| `update:inputValue` | `any` | Fired when the active input value changes |
| `update:modelValue` | `ICompositeItem[]` | Fired when the multi-value collection updates |

- **Usage Examples**:
```typescript
// Contact types with per-selection input config
const contactTypes = [
  { label: 'Email', code: 'email', inputConfig: { type: 'textbox', inputType: 'email', placeholder: 'user@example.com' } },
  { label: 'Phone', code: 'phone', inputConfig: { type: 'maskedtextbox', mask: '+99 (999) 999-9999' } },
]

// Cascading combobox (Country → City)
const countries = [
  { label: 'Turkey', code: 'tr', inputConfig: { type: 'combobox', inputDataProvider: turkishCitiesDP, inputLabelField: 'name' } },
  { label: 'Germany', code: 'de', inputConfig: { type: 'combobox', inputDataProvider: germanCitiesDP, inputLabelField: 'name' } },
]
```

### `KDropdown`
- **Purpose**: Floating dropdown panel with smart viewport-aware positioning. Teleports its content to the target portal to escape overflow-hidden ancestors.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `v-model:isOpen` | `boolean` | `false` | `true`, `false` | Controls open/closed state |
| `fullWidth` | `boolean` | `false` | `true`, `false` | Sets min-width to match anchor element width |
| `anchorEl` | `HTMLElement` | `undefined` | Any element ref | The element the dropdown is positioned relative to |
| `teleportTo` | `string` | `'body'` | CSS selector | Override teleport target (auto-detects modal portals) |
| `direction` | `string` | `'auto'` | `'auto'`, `'bottom'`, `'top'`, `'left'`, `'right'` | Preferred opening direction. `'auto'` measures available space and picks the best fit (prefers bottom → top → right → left). Forced values fall back gracefully if space is insufficient. |
| `align` | `string` | `'left'` | `'left'`, `'right'` (for vertical dirs); `'top'`, `'bottom'` (for horizontal dirs) | Secondary cross-axis alignment. For top/bottom directions: aligns the dropdown's left or right edge with the anchor. For left/right directions: aligns the dropdown's top or bottom edge with the anchor. |

- **Direction & Align Combinations**:
  - `direction="bottom"` (default): opens below anchor. `align="left"` (default) left-aligns to anchor; `align="right"` right-aligns to anchor.
  - `direction="top"`: opens above anchor. Same left/right align semantics.
  - `direction="right"`: opens to the right of the anchor. `align="top"` (default for horizontal) top-aligns; `align="bottom"` bottom-aligns.
  - `direction="left"`: opens to the left of the anchor. Same top/bottom align semantics.
  - `direction="auto"`: measures viewport space at open time and picks best direction automatically.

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

### 2.2.1 Unified Calendar Customization Props (`markedDays` & `definedDays`)
All calendar-based components (`KCalendar`, `KDatePicker`, and `KDateTimePicker`) share a unified prop interface:
- **`markedDays`**: `IMarkedDay[]` *(default: `[]`)* — Highlighting specific dates with dots/badges.
- **`definedDays`**: `IDefinedDay[]` *(default: `[]`)* — Applying custom styles (e.g., coloring weekends) or disabling specific dates.

*(Note: `KHourPicker` is a time-only selector and does not accept calendar day props).*

### 2.2.2 Form & Input Validation Architecture
Katlux provides a standardized, reactive validation system built directly into all form components (`KTextbox`, `KMaskTextbox`, `KTextarea`, `KCombobox`, `KRadiobox`, `KCheckbox`, `KDatePicker`, `KDateTimePicker`, `KTreePicker`, `KCompositeInput`).

#### Universal Validation Props
Every input component accepts:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state. Applies thematic border classes (`is-success`, `is-warning`, `is-error`) via active preset CSS variables. |
| `validationText` | `string` | `''` | User-facing feedback message displayed immediately below the input. Only visible when `validation` is `'success'`, `'warning'`, or `'error'`. |

#### Semantic States & Design Tokens
- **`null` (Clean / Default)**: Neutral state. Default input borders (`var(--border-color)`), no validation text rendered.
- **`'success'`**: Constraint met / verified. Accented with `var(--success-500)` and green feedback text.
- **`'warning'`**: Advisory condition (e.g. approaching character limit, weak password, or asynchronous check pending). Accented with `var(--warning-500)`.
- **`'error'`**: Constraint violated (e.g. required field empty, format failure, server conflict). Accented with `var(--danger-500)`.

#### Standard Implementation Patterns

1. **Reactive Computed Rules (Real-Time)**:
```typescript
const email = ref('')
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emailValidation = computed(() => {
  if (!email.value) return null
  if (emailRegex.test(email.value)) return 'success'
  if (email.value.includes('@') && !email.value.includes('.')) return 'warning'
  return 'error'
})

const emailValidationText = computed(() => {
  if (!email.value) return ''
  if (emailRegex.test(email.value)) return 'Valid email format'
  if (email.value.includes('@') && !email.value.includes('.')) return 'Incomplete domain extension'
  return 'Please enter a valid email address'
})
```
```pug
KTextbox(
  v-model="email"
  type="email"
  placeholder="user@example.com"
  :validation="emailValidation"
  :validationText="emailValidationText"
  showClear
)
```

2. **Debounced Asynchronous / Remote Validation**:
```typescript
const username = ref('')
const asyncValidation = ref<'success' | 'warning' | 'error' | null>(null)
const asyncValidationText = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

watch(username, (val) => {
  if (timer) clearTimeout(timer)
  const clean = val.trim()
  if (!clean) {
    asyncValidation.value = null
    asyncValidationText.value = ''
    return
  }
  // Set in-flight warning state
  asyncValidation.value = 'warning'
  asyncValidationText.value = `Checking availability for "${clean}"...`

  timer = setTimeout(async () => {
    const isTaken = ['admin', 'root', 'support'].includes(clean.toLowerCase())
    if (isTaken) {
      asyncValidation.value = 'error'
      asyncValidationText.value = `Username "${clean}" is already taken`
    } else {
      asyncValidation.value = 'success'
      asyncValidationText.value = `Username "${clean}" is available!`
    }
  }, 400)
})
```

3. **Complete Form Submission Handling**:
```typescript
const form = reactive({ name: '', email: '', terms: false })
const submitted = ref(false)

const formErrors = computed(() => {
  const errs: string[] = []
  if (!form.name.trim()) errs.push('Full Name is required')
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.push('Valid Email is required')
  if (!form.terms) errs.push('You must accept the terms of service')
  return errs
})

function getFieldState(field: keyof typeof form) {
  if (!submitted.value) return null
  if (field === 'name') return form.name.trim() ? 'success' : 'error'
  if (field === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'success' : 'error'
  if (field === 'terms') return form.terms ? 'success' : 'error'
  return null
}

function submitForm() {
  submitted.value = true
  if (formErrors.value.length === 0) {
    // Dispatch validated payload to backend
  }
}
```
```pug
KAlert(v-if="submitted && formErrors.length > 0" type="danger" title="Validation Errors")
  ul
    li(v-for="err in formErrors" :key="err") {{ err }}

KTextbox(
  v-model="form.name"
  :validation="getFieldState('name')"
  validationText="Full Name is required"
  placeholder="Name"
)
KButton(type="primary" @click="submitForm") Submit
```

---

## 2.3. Data & Advanced Display

### `KDatatable`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data engine |
| `visibleFields` | `string[]` | `null` | Array of keys to show (null = all) |
| `columnHeaders` | `Record<string, string>` | `{}` | Maps field keys to human-readable labels |
| `columnWidths` | `Record<string, string>` | `{}` | Maps field keys to CSS widths |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows. **Automatically enables multi-selection checkboxes** on rows and the header select-all toggle when provided |
| `cellSlots` | `Record<string, any>` | `undefined` | Custom cell slots map (alternative to template slots) |
| `headerSlots` | `Record<string, any>` | `undefined` | Custom header slots map (alternative to template slots) |
| `emptyStateText` | `string` | `'no result'` | Message when dataset is empty |
| `emptyFilterStateText`| `string` | `'no result found for filter'` | Message when filtered dataset is empty |
| `v-model:currentPage` / `currentPage` | `number` | `undefined` | Current page number with two-way sync to provider |
| `v-model:pageSize` / `pageSize` | `number` | `undefined` | Page size number with two-way sync to provider |
| `v-model:filter` / `filter` | `IDataFilter \| null` | `undefined` | Active filter object with two-way sync |
| `v-model:sortList` / `sortList` | `IDataSort[]` | `undefined` | Active sort definitions with two-way sync |
| `v-model:selectedRows` / `selectedRows`| `any[]` | `[]` | Array of currently selected row objects (preserved across page changes) |
| `v-model:selectAll` / `selectAll` | `boolean` | `false` | Header select-all boolean state |
| `v-model:unselectedRows` / `unselectedRows` | `any[]` | `[]` | Excluded row objects when `selectAll: true` in dataset scope |
| `selectAllScope` | `'page' \| 'dataset'` | `'page'` | Scope for header select-all toggle. Automatically defaults/overrides to `'dataset'` when `virtualScroll: true` |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@update:filter` | `(filter: IDataFilter \| null)` | Emitted when filter changes |
| `@update:sortList` | `(sortList: IDataSort[])` | Emitted when sorting changes |
| `@update:selectedRows` | `(rows: any[])` | Emitted when selectedRows changes |
| `@update:selectAll` | `(all: boolean)` | Emitted when selectAll state changes |
| `@update:unselectedRows` | `(rows: any[])` | Emitted when unselectedRows changes |
| `@update:selectAllScope` | `(scope: 'page' \| 'dataset')` | Emitted when selectAllScope changes |

> [!NOTE]
> **Component-Level Selection Architecture (Option B)**:
> - **Pure Headless DataProvider**: DataProviders are strictly headless data services (fetching, sorting, filtering, caching, pagination) and contain **zero selection state**. This ensures multiple components (e.g. Datatable and Combobox, or multiple Datatables) can safely share the same data provider instance without selection crosstalk.
> - **Multi-Page Selection Retention**: Navigating across pages via pagination does NOT reset `selectedRows`. Selections across multiple pages are retained until explicitly deselected or cleared.
> - **Select All Scope (`selectAllScope: 'page' | 'dataset'`)**:
>   - `'page'` (Default): The header checkbox selects only the visible page rows and adds them to `selectedRows`. Navigating to another page keeps previous selections.
>   - `'dataset'`: The header checkbox sets `selectAll = true` as a fast flag without duplicating thousands/millions of records in memory. Deselected rows are recorded in `unselectedRows`, turning the header checkbox into an indeterminate state (`isIndeterminate: true`). Clicking select-all again clears all selections.
>   - **Virtual Scrolling Incompatibility & Override**: Virtual scrolling renders a continuous window without discrete pages. Therefore, when `virtualScroll: true`, `selectAllScope` automatically defaults to `'dataset'`. If `selectAllScope="page"` is explicitly set with `virtualScroll: true`, `KDatatable` logs a console warning and automatically overrides the scope to `'dataset'`.
>
> **Mobile Responsiveness**: The datatable container provides native horizontal scrolling with touch scrolling support (`-webkit-overflow-scrolling: touch`) and `white-space: nowrap` on cells to prevent columns from collapsing awkwardly on small screens. Below `768px`, the table footer automatically stacks vertically to keep bulk actions and pagination cleanly separated.

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#cell-[field]` | `{ row: any, value: any }` | Custom cell renderer |
| `#header-[field]`| `{ field: string }` | Custom header renderer |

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

### `KGantt`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Resource data source |
| `columns` | `ITreeViewColumn[]`| **Required** | Left-side resource columns |
| `treeColumnIndex` | `number` | `0` | Column index displaying the hierarchical tree expander |
| `startDate` | `Date \| string` | Now - 15d | Timeline start date (date mode) |
| `endDate` | `Date \| string` | Now + 45d | Timeline end date (date mode) |
| `startingPoint` | `number` | `undefined` | Timeline starting integer (numeric mode) |
| `endingPoint` | `number` | `undefined` | Timeline ending integer (numeric mode) |
| `mode` | `string` | `'date'` | Timeline mode: `'date'` or `'numeric'` |
| `snapTo` | `string` | `'day'` | Drag snapping unit |
| `editable` | `boolean` | `true` | Enables interactive dragging and resizing of tasks |
| `taskMapping` | `any` | `undefined` | Custom mapping definition for task data structure |
| `resourceTypeField`| `string` | `undefined` | Field identifying resource row classification |
| `taskTypeField` | `string` | `undefined` | Field identifying individual task classifications |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `idKey` | `string` | `'id'` | Unique identifier field |
| `v-model:selectedRows` / `selectedRows` | `any[]` | `[]` | Selected resource rows |
| `v-model:selectAll` / `selectAll` | `boolean` | `false` | Global select all |
| `v-model:task` | `any` | `null` | Selected task |
| `virtualScroll` | `boolean` | `false` | Enables DOM virtualization for large resource datasets |
| `itemHeight` | `number` | `40` | Fixed height in px for each resource row |
| `viewportHeight` | `number` | `500` | Height in px of the scrollable viewport |
| `buffer` | `number` | `5` | Number of off-screen buffer rows rendered above/below |

### `KPagination`
- **Purpose**: Pagination controls. Operates either connected directly to an `ADataProvider` or in standalone mode with two-way `v-model` binding.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | `undefined` | Optional data provider. When provided, automatically synchronizes with provider page and page size |
| `v-model` / `modelValue` | `number` | `1` | Active page number (standalone or override) |
| `v-model:currentPage` / `currentPage` | `number` | `1` | Explicit named prop for active page number |
| `v-model:pageSize` / `pageSize` | `number` | `10` | Items per page (standalone or override) |
| `totalItems` | `number` | `undefined` | Total record count (required for standalone mode without `dataProvider`) |
| `maxVisiblePages` | `number` | `10` | Maximum numeric page buttons shown |

> [!NOTE]
> **Mobile Pagination**: On viewports `<= 640px`, pagination controls automatically center. On viewports `<= 480px`, distant page numbers and ellipses are hidden, keeping only the active window and navigation arrows to avoid multi-line button wrapping.

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `(page: number)` | Emitted when page changes (`v-model`) |
| `@update:currentPage` | `(page: number)` | Emitted when page changes (`v-model:currentPage`) |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes (`v-model:pageSize`) |
| `@change` | `(page: number)` | Emitted when page changes |

### `KDataIterator`
- **Purpose**: Flexible list iterator with support for custom row templates, pagination, and bulk actions.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data engine |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `visibleFields` | `string[]` | `null` | Array of keys to expose |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `v-model:search` / `search` | `string` | `''` | Search string with two-way binding |
| `v-model:page` / `v-model:currentPage` / `page` | `number` | `1` | Current page with two-way binding |
| `v-model:itemsPerPage` / `v-model:pageSize` / `itemsPerPage` | `number` | `10` | Items per page with two-way binding |
| `v-model:selectedRows` / `selectedRows` | `any[]` | `[]` | Selected rows array with two-way binding |
| `v-model:selectAll` / `selectAll` | `boolean` | `false` | Select-all boolean state with two-way binding |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:page` | `(page: number)` | Emitted when page changes |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:itemsPerPage`| `(size: number)` | Emitted when page size changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@update:search` | `(search: string)` | Emitted when search changes |
| `@update:selectedRows`| `(rows: any[])` | Emitted when selection changes |
| `@update:selectAll` | `(all: boolean)` | Emitted when selectAll toggles |

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#row` | `{ row: any, rowActions: any[] }` | Custom template for each data item |

---

## 2.4. Trees & Navigation

### `KTreeView`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Must be a Tree provider |
| `columns` | `ITreeViewColumn[]`| **Required** | Column definitions |
| `treeColumnIndex` | `number` | `0` | Which column gets the expander |
| `idKey` | `string` | `'id'` | Unique ID field |
| `parentKey` | `string` | `'parentId'` | Parent reference field |
| `expandedByDefault`| `boolean` | `false` | Whether branch nodes are expanded by default |
| `v-model:expandedNodes` / `expandedNodes` | `(string \| number)[]` | `[]` | Array of expanded node IDs with two-way binding |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action menu |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `selectedRows` | `any[]` | `[]` | Currently selected rows (supports `v-model:selectedRows`) |
| `selectAll` | `boolean` | `false` | Header select-all state (supports `v-model:selectAll`) |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `selectable` | `boolean` | `false` | Enable node clicking for selection |
| `searchtext` | `string` | `''` | Live filtering text |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:expandedNodes` | `value: (string \| number)[]` | Emitted when node expansion changes (`v-model:expandedNodes`) |
| `@update:selectedRows` | `value: any[]` | Emitted when row selection changes (`v-model:selectedRows`) |
| `@update:selectAll` | `value: boolean` | Emitted when select-all state toggles (`v-model:selectAll`) |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#cell-[field]` | `{ row: any, field: string, value: any }` | Custom cell renderer for a column |
| `#header-[field]` | `{ field: string }` | Custom header renderer for a column |

### `KTree`
- **Purpose**: Hierarchical data display with toggle, live search, full WAI-ARIA Tree View compliance, and high-performance virtual scrolling.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Must be a tree-capable provider (e.g. `CTreeClientDataProvider`) |
| `labelField` | `string` | `'name'` | Field to display as label |
| `iconField` | `string` | `'icon'` | Field for node icon name |
| `disabled` | `boolean` | `false` | Disable interactions |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `isNodeSelected`| `Function` | `() => false` | Custom selection logic handler |
| `selectable` | `boolean` | `false` | Enable node clicking for selection |
| `v-model` / `v-model:selectedNode` / `selectedNode` | `any` | `null` | Selected node with two-way binding |
| `v-model:expandedNodes` / `expandedNodes` | `Set<string \| number> \| (string \| number)[]` | `undefined` | Expanded node IDs with two-way binding |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live filtering search text with two-way binding |
| `virtualScroll` | `boolean` | `false` | Enable virtual windowing for massive hierarchies (5,000+ nodes) |
| `itemHeight` | `number` | `32` | Height of each tree node in pixels when virtualized |
| `viewportHeight` | `number` | `400` | Viewport container height in pixels when virtualized |
| `buffer` | `number` | `5` | Buffer rows rendered above and below virtual viewport |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `node: any` | Emitted when selected node changes (`v-model`) |
| `@update:selectedNode` | `node: any` | Emitted when selected node changes (`v-model:selectedNode`) |
| `@select` | `node: any` | Emitted when a node is selected / clicked |
| `@node-click` | `node: any` | Emitted when a node is clicked |
| `@node-toggle` | `nodeId: string \| number` | Emitted when a node's chevron is toggled |
| `@update:expandedNodes`| `nodes: Set<string \| number> \| (string \| number)[]` | Emitted when expansion state changes (`v-model:expandedNodes`) |
| `@update:searchtext` | `text: string` | Emitted when search text changes (`v-model:searchtext`) |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#node` | `{ node: ITreeNode, data: any }` | Top-priority slot for custom node content |
| `#item` | `{ node: ITreeNode, data: any }` | Custom content for node (falls back to `#node`) |
| `#default` | `{ node: ITreeNode, data: any }` | Fallback for `#item` slot |
- **WAI-ARIA Tree View Keyboard Accessibility**:
  - `ArrowRight`: On a closed parent, expands the node without moving focus. On an open parent, moves focus to the first child. On a leaf node, does nothing.
  - `ArrowLeft`: On an open parent, collapses the node without moving focus. On a child node or closed node, moves focus to its parent node.
  - `ArrowDown`: Moves focus to the next visible node.
  - `ArrowUp`: Moves focus to the previous visible node.
  - `Home`: Moves focus to the first visible node in the tree.
  - `End`: Moves focus to the last visible node in the tree (automatically scrolls virtual viewport).
  - `Enter` / `Space`: Selects or toggles the focused node.
  - **Roving Tabindex**: Exactly one `treeitem` has `tabindex="0"`; all other treeitems have `tabindex="-1"`. Inner virtual scroll container has no double tab stops.
  - **ARIA Hierarchy**: In standard mode, children are enclosed in `.tree-node-group[role="group"]`. In virtual mode, flat treeitems are decorated with `aria-level`, `aria-setsize`, and `aria-posinset`.

### `KTreePicker`
- **Purpose**: Dropdown component containing a searchable `KTree`.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `any` | `null` | Selected node(s) |
| `v-model:isOptionsOpen` | `boolean` | `false` | Controls the visibility of the dropdown |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live search text with two-way binding |
| `v-model:expandedNodes` / `expandedNodes` | `(string \| number)[]` | `[]` | Expanded node IDs with two-way binding |
| `dataProvider` | `ADataProvider` | **Required** | Tree data provider |
| `labelField` | `string` | **Required** | Field to display as label |
| `valueField` | `string` | `null` | Optional. Field to bind v-model with (primitive). Falls back to `idKey`. |
| `placeholder` | `string` | `'Select...'` | Input placeholder text |
| `disabled` | `boolean` | `false` | Disable interactions |
| `idKey` | `string` | `'id'` | Unique ID field |
| `parentKey` | `string` | `'parentId'` | Parent reference field |
| `iconField` | `string` | `undefined` | Field for node icon name |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `searchbox` | `boolean` | `false` | Enable live search |
| `searchPlaceholder` | `string` | `'Search...'` | Placeholder for the search input |
| `closeOnSelect` | `boolean` | `true` | Auto-close dropdown |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below the picker |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `value: any` | Emitted when selected node changes |
| `@update:isOptionsOpen` | `open: boolean` | Emitted when dropdown opens/closes |
| `@update:searchtext` | `text: string` | Emitted when search changes (`v-model:searchtext`) |
| `@update:expandedNodes` | `nodes: (string \| number)[]` | Emitted when expansion changes (`v-model:expandedNodes`) |
| `@change` | `node: any` | Emitted on selection change |
- **Slots**: Forwards all slots to its internal `KTree` (e.g., `#item`, `#default`).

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

### `KContextMenu`
- **Purpose**: Right-click popup actions positioned at specific coordinates. Teleports its content to avoid overflow issues.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model:isOpen` | `boolean` | `false` | Controls the visibility of the context menu |
| `x` | `number` | `0` | The horizontal coordinate (clientX) where the menu should open |
| `y` | `number` | `0` | The vertical coordinate (clientY) where the menu should open |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
- **Slots**: `default` (List of actions or content to display).
- **Keyboard Navigation & WAI-ARIA**:
  - Menu container is rendered with `role="menu"`, `aria-orientation="vertical"`, and `tabindex="-1"`.
  - Automatically focuses the first interactive item (`a`, `button`, `[role="menuitem"]`) upon opening.
  - `ArrowDown` / `ArrowUp`: Focus roving between menu items with cyclic wrapping.
  - `Home` / `End`: Focuses the first / last interactive menu item.
  - `Escape` / `Tab`: Dismisses the context menu and restores focus.

---

## 2.5. Feedback & Utilities

### `KIcon`
- **Props**: `iconname` (Required), `width`, `height`, `rotate`.
- **Available Icons**: `'close'`, `'search'`, `'chevron'`, `'calendar'`, `'folder'`, `'file'`, `'home'`, `'arrow-left'`, `'arrow-right'`, `'arrow-up'`, `'arrow-down'`, `'plus'`, `'minus'`, `'multiply'`, `'divide'`, `'info'`, `'mail'`, `'type'`, `'hash'`, `'user'`, `'check'`, `'settings'`, `'trash'`, `'edit'`, `'menu'`, `'more-vertical'`, `'warning'`, `'eye'`, `'eye-off'`, `'logout'`, `'refresh'`, `'download'`, `'upload'`, `'link'`, `'bell'`, `'phone'`, `'message-square'`, `'star'`, `'heart'`, `'shopping-bag'`, `'share'`, `'lock'`, `'map-pin'`, `'copy'`, `'external-link'`, `'clock'`, `'camera'`, `'image'`.
- **Styling**: Icons inherit their primary color from `currentColor` (set via CSS `color`). For complex icons with secondary layers (e.g. `calendar`), define the `--icon-secondary` CSS variable (e.g., `--icon-secondary: var(--primary-900);`).
- **Testing Note**: `KIcon` resolves SVG components at runtime via Vite's `import.meta.glob`. In headless Vitest test environments, `import.meta.glob` is Vite-specific and resolves empty without a running dev server; unit tests (`KIcon.logic.spec.ts`) therefore validate pure sizing, dimension formatting, and default properties. Full SVG rendering is verified in browser E2E tests.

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

### `KToast`
- **Purpose**: Temporary notification or informative message that can auto-hide.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | Controls visibility |
| `text` | `string` | `''` | Message content |
| `title` | `string` | `''` | Optional header/title |
| `timeout` | `number` | `3000` | Auto-hide delay (ms). 0 to disable. |
| `teleport` | `boolean` | `false` | Teleport to body (fixed top-right) |
| `type` | `string` | `'info'` | `'primary'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'error'`, `'default'` |
| `pauseOnHover` | `boolean` | `true` | Pauses the auto-dismiss timer while hovered |
- **Slots**: `default` (overrides `text` prop).
- **Events**: `@close`, `@update:modelValue`.

### Global Notification Queue (`useToast()`)
Imperative notification composable accessible across any component, store, or composable:
```ts
const toast = useToast()

// Variant shortcuts
toast.success('Record created!')
toast.error('Failed to update')
toast.warning('Check connection')
toast.info('New message received')
toast.primary('System announcement')

// Custom configuration and positions
toast.show('Custom Alert', {
  title: 'Network Sync',
  position: 'bottom-right', // 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
  duration: 4000,
  pauseOnHover: true,
  onClose: () => console.log('Closed')
})

// Dismissal
toast.dismiss(id)
toast.clear() // Clear all toasts
toast.clear('top-right') // Clear specific position
```
- **Auto-Mounting**: `KToastContainer` is mounted automatically to `document.body` by `@katlux/toolkit`, requiring zero boilerplate in consumer projects.

### `KBulkActions`
- **Purpose**: Container for performing operations on multiple selected rows.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bulkActions` | `IKDatatableAction[]` | **Required** | Defined actions |
| `selectedRows` | `any[]` | **Required** | Current selection array |
| `selectAll` | `boolean` | `false` | Global dataset selection flag |
| `unselectedRows` | `any[]` | `[]` | Excluded rows when selectAll is true in dataset scope |
| `filter` | `any` | `undefined` | Active data provider filter to pass to bulk action callbacks |
| `idKey` | `string` | `'id'` | Unique identifier field for row key extraction |

- **Feature — Interchangeable Row & Bulk Actions & Rich Context**:
  `IKDatatableAction` definitions are interchangeable between row-level actions and bulk actions. When invoked via `KBulkActions`, the callback receives `(payload, selectAll, filter)` where `payload` is the array of applicable rows, augmented with context properties `isAllSelected`, `selectedRows`, `selectedRowKeys`, `unselectedRows`, `unselectedRowKeys`, and `filter`.

---

## 2.6. Customizing with Scoped Slots (Pug Examples)
Many components expose data to their slots using scoped variables.

### `KTree` Item Customization
```pug
KTree(:dataProvider="myProvider")
  template(#item="{ data, node }")
    KGrid(align="center")
      KIcon(:iconname="data.type === 'folder' ? 'folder' : 'file'")
      span {{ data.name }}
      span.badge(v-if="node.hasChildren") {{ node.depth }}
```

### `KDatatable` Cell Customization
```pug
KDatatable(:dataProvider="myProvider" :visibleFields="['id', 'status']")
  template(#cell-id="{ value }")
    span(style="color: red") # {{ value }}
  
  template(#cell-status="{ row, value }")
    KIcon(:iconname="value === 'success' ? 'check' : 'close'")
    span {{ value }}
```

---

## 2.7. eCommerce Block Components (`@katlux/block-ecommerce`)

### `KProductList`
- **Purpose**: Paginated, responsive product catalog display supporting grid and list layouts, item actions, skeleton loading, and two-way pagination synchronization.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data provider delivering product items |
| `layout` | `'grid' \| 'list'` | `'grid'` | Display mode: grid or list |
| `gridColumns` | `number \| string` | `4` | Number of columns in grid layout |
| `gap` | `string` | `'1rem'` | CSS gap between product cards |
| `locale` | `string` | `undefined` | Locale for currency/text formatting |
| `emptyText` | `string` | `undefined` | Custom empty state message |
| `rowActions` | `KProductRowAction[]`| `[]` | Action buttons (e.g. Add to Cart, Quick View) |
| `v-model:currentPage` / `currentPage` | `number` | `undefined` | Active page with two-way binding |
| `v-model:pageSize` / `pageSize` | `number` | `undefined` | Page size with two-way binding |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@page-change` | `(page: number)` | Emitted on page transition |

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#default` | `{ item: KProductItemData, index: number }` | Custom card template (replaces `KProductListItem`) |
| `#loading` | `{ loading: boolean }` | Custom loading skeleton state |
| `#empty` | None | Custom empty results view |

---

## 2.8. Chart Block Components (`@katlux/block-charts`)

Pre-built, responsive SVG charting components supporting animation, zoom, pan, tooltips, legends, and direct data provider integration.

> [!IMPORTANT]
> **DataProviders with Charts (Single-Page Architecture & Full Data Access)**:
> Server-side DataProviders (`CFlatServerDataProvider`, `CAPIFlatServerDataProvider`) intentionally draw **one page at a time** (`pageData`). This deliberate architecture supports future developments such as chart-level pagination, deep interactive zooming in/out, and virtual windowing over massive time-series/scatter datasets.
> - **Full Dataset Plotting**: To render the entire unpaginated dataset in a chart, developers should:
>   1. Configure `pageSize: -1` on the DataProvider (e.g. `new CAPIFlatClientDataProvider({ pageSize: -1 })`), OR
>   2. Use client-side DataProviders (`CFlatClientDataProvider`) loaded with complete rows.
> - **Paginated / Windowed Plotting**: For paginated or segmented charts, adjust `pageSize` to the desired window size (e.g. `pageSize: 50` or `pageSize: 100`).

### `KLineChart`
- **Purpose**: Interactive multi-series line chart with optional smooth curves, markers, tooltips, and wheel navigation.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data provider or raw array of data points |
| `xField` | `string` | `'x'` | Key for horizontal X-axis values |
| `yField` | `string` | `'y'` | Key for vertical Y-axis values |
| `seriesField` | `string` | `undefined` | Key for multi-series grouping |
| `animated` | `boolean` | `true` | Enables path entrance animations |
| `zoomable` | `boolean` | `true` | Enables drag-box and interactive zooming |
| `wheelNavigation` | `boolean` | `true` | Enables scroll-wheel zooming and panning |
| `maxZoom` | `number` | `10` | Maximum zoom magnification factor |
| `colors` | `string[]` | `undefined` | Array of theme color hex/CSS codes |
| `backgroundColor` | `string` | `undefined` | Chart canvas background |
| `showLegend` | `boolean` | `true` | Displays color-coded legend |
| `xAxisTitle` | `string` | `undefined` | Label displayed on X axis |
| `yAxisTitle` | `string` | `undefined` | Label displayed on Y axis |

### `KAreaChart`
- **Purpose**: Area chart component displaying volume/trends beneath lines with support for stacked and unstacked modes.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data provider or raw data array |
| `xField` | `string` | `'x'` | Key for horizontal X-axis values |
| `yField` | `string` | `'y'` | Key for vertical Y-axis values |
| `seriesField` | `string` | `undefined` | Key for multi-series grouping |
| `stacked` | `boolean` | `false` | When true, stacks series areas cumulatively |
| `animated` | `boolean` | `true` | Enables path entrance animations |
| `zoomable` | `boolean` | `true` | Enables interactive zooming |
| `wheelNavigation` | `boolean` | `true` | Enables mouse-wheel zoom & pan |
| `maxZoom` | `number` | `10` | Maximum zoom magnification factor |
| `colors` | `string[]` | `undefined` | Color palette array |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `xAxisTitle` | `string` | `undefined` | Label displayed on X axis |
| `yAxisTitle` | `string` | `undefined` | Label displayed on Y axis |

### `KBarChart`
- **Purpose**: Versatile bar chart supporting simple, clustered, stacked, vertical, and horizontal orientations.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `categoryField` | `string` | `'category'` | Key for categorical axis labels |
| `valueField` | `string` | `'value'` | Key for numeric bar lengths |
| `groupField` | `string` | `undefined` | Key for clustering or stacking subgroups |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Bar orientation direction |
| `mode` | `'simple' \| 'clustered' \| 'stacked'` | `'simple'` | Grouping display mode |
| `animated` | `boolean` | `true` | Bar height growth animation |
| `zoomable` | `boolean` | `true` | Interactive zoom support |
| `wheelNavigation` | `boolean` | `true` | Wheel zoom/pan support |
| `maxZoom` | `number` | `10` | Max zoom factor |
| `colors` | `string[]` | `undefined` | Color palette array |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `xAxisTitle` | `string` | `undefined` | Label on X axis |
| `yAxisTitle` | `string` | `undefined` | Label on Y axis |

### `KPieChart`
- **Purpose**: Pie and donut chart with animated arcs, slice highlights, percentages, and legend.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `labelField` | `string` | `'label'` | Slice category label key |
| `valueField` | `string` | `'value'` | Numeric slice magnitude key |
| `donut` | `boolean` | `false` | When true, renders with an inner cutout ring |
| `animated` | `boolean` | `true` | Arc expansion animation |
| `colors` | `string[]` | `undefined` | Slice color palette |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `title` | `string` | `undefined` | Chart title |

### `KScatterChart`
- **Purpose**: Scatter and bubble chart plotting multi-dimensional coordinates with variable bubble sizes.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `xField` | `string` | `'x'` | Horizontal coordinate key |
| `yField` | `string` | `'y'` | Vertical coordinate key |
| `seriesField` | `string` | `undefined` | Series group key |
| `sizeField` | `string` | `undefined` | Optional bubble diameter scale key |
| `labelField` | `string` | `undefined` | Point tooltip label key |
| `animated` | `boolean` | `true` | Point entrance animation |
| `zoomable` | `boolean` | `true` | Interactive zoom support |
| `wheelNavigation` | `boolean` | `true` | Wheel zoom/pan support |
| `maxZoom` | `number` | `10` | Max zoom factor |
| `colors` | `string[]` | `undefined` | Series color palette |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `xAxisTitle` | `string` | `undefined` | Label on X axis |
| `yAxisTitle` | `string` | `undefined` | Label on Y axis |

### `KHeatMap`
- **Purpose**: Two-dimensional matrix heat grid visualizing values with continuous color gradients.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `rowField` | `string` | `'row'` | Vertical matrix row key |
| `columnField` | `string` | `'column'` | Horizontal matrix column key |
| `valueField` | `string` | `'value'` | Numeric matrix cell value key |
| `colorLow` | `string` | `undefined` | Minimum intensity gradient color |
| `colorHigh` | `string` | `undefined` | Maximum intensity gradient color |
| `colors` | `string[]` | `undefined` | Custom multi-stop gradient array |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Gradient legend bar |
| `xAxisTitle` | `string` | `undefined` | Label on horizontal axis |
| `yAxisTitle` | `string` | `undefined` | Label on vertical axis |

- **Example Chart Usage (Pug)**:
```pug
KLineChart(
  :dataProvider="salesProvider"
  xField="date"
  yField="revenue"
  seriesField="channel"
  :animated="true"
  :zoomable="true"
)
```

---

## 2.9. Directives Reference

### `v-click-outside`
- **Purpose**: Detects click events outside the host element. Supports standalone function callbacks as well as options objects with `extraInside` exceptions (selectors, elements, or predicate functions).
- **Usage (Pug)**:
```pug
// Simple callback
div(v-click-outside="closeDropdown")
  p Dropdown Content

// With extra inside exclusion (e.g., trigger button)
div(v-click-outside="{ handler: closeDropdown, extraInside: '#open-btn' }")
```

### Form Validation Directives & Semantic Classes
- Form components automatically apply semantic class names matching validation state:
  - `is-success`: Border and focus rings use `var(--success-500)`.
  - `is-warning`: Border and focus rings use `var(--warning-500)`.
  - `is-error`: Border and focus rings use `var(--danger-500)`.
- Use universal validation props (`:validation="state"` and `:validationText="msg"`) across all input components.
