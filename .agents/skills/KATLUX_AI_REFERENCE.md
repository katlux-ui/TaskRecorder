# Katlux Toolkit: AI Implementation & Reference Guide

This document is the authoritative reference for AI assistants building applications with the Katlux Toolkit. It covers configuration, components, data management, and development standards.

> [!TIP]
> **Adding this guide to a project**: Run the following command inside any Katlux-powered project to install this reference file at `.agents/skills/KATLUX_AI_REFERENCE.md`:
> ```bash
> npx @katlux/toolkit katlux-add-ref
> ```
> Re-run at any time to update to the latest version.

## 1. Project Configuration

### `nuxt.config.ts`
```typescript
export default defineNuxtConfig({
	modules: ['@katlux/toolkit'],
	runtimeConfig: {
		public: {
			katluxToolkit: {
				template: 'default', // Active template name
				templatesDir: '~/templates', // Path to custom template overrides
			},
		},
	},
})
```

> [!NOTE]
> The `@katlux/toolkit` module automatically configures watchers (polling, ignored paths) and Vite SSR settings. You do **not** need to add `nitro.watchOptions` or `watchers.chokidar` manually.

### `app.config.ts`
```typescript
export default defineAppConfig({
	katluxToolkit: {
		presetList: [
			{ name: 'Default', value: 'default' },
			{ name: 'Modern', value: 'modern' },
			{ name: 'Dark Mode', value: 'dark' },
			{ name: 'Dark over Modern', value: ['dark', 'modern'] } // Multi-preset inheritance stack
		],
		// Accepts a single preset string (e.g., 'modern') or a priority array (e.g., ['dark', 'modern'])
		// Priority order: Dark overrides Modern, which overrides Default fallback
		activePreset: ['dark', 'modern'],
	},
})
```

### Installable Katlux Packages

The following table lists all official Katlux packages, their current versions, descriptions, and NPM install commands:

| Package Name | Current Version | Description | Installation Command |
| --- | --- | --- | --- |
| `@katlux/toolkit` | `0.1.0-alpha.85` | Core Nuxt module, UI toolkit, presets, and components | `npm install @katlux/toolkit@alpha` |
| `@katlux/providers` | `0.1.0-alpha.81` | Core data providers, client caching, and state structures | `npm install @katlux/providers@alpha` |
| `@katlux/preset-modern` | `0.1.0-alpha.74` | Modern design preset and styling variables | `npm install @katlux/preset-modern@alpha` |
| `@katlux/preset-dark` | `0.1.0-alpha.5` | Sleek Dark Mode design preset | `npm install @katlux/preset-dark@alpha` |
| `@katlux/block-charts` | `0.1.0-alpha.74` | Pre-built charting block components | `npm install @katlux/block-charts@alpha` |
| `@katlux/block-ecommerce` | `0.1.0-alpha.74` | Pre-built eCommerce block components | `npm install @katlux/block-ecommerce@alpha` |

> [!NOTE]
> Katlux packages are currently published under the `@alpha` tag on NPM. Always append `@alpha` or the specific version tag when adding dependencies.

---

## 2. Component Reference

### 2.1. Layout & Containers

#### `KGrid`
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

#### `KPanel`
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
| Slot | Scope | Description |
| --- | --- | --- |
| `header` | None | Replaces title in header |
| `default` | None | Main body content |
| `footer` | None | Bottom action/info area |

#### `KAccordion` / `KAccordionItem`
- **Purpose**: Collapsible content sections.
- **KAccordion Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `multiOpen` | `boolean` | `false` | Allow multiple items open simultaneously |
- **KAccordionItem Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **Required** | Header text |
| `isOpen` | `boolean` | `false` | Initial expansion state |
- **Slots**: `default` (Content inside the item).

#### `KTabs` / `KTabItem`
- **Purpose**: Tabbed navigation container.
- **KTabs**: Automatically processes `KTabItem` children.
- **KTabItem Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **Required** | Tab button label |
| `isOpen` | `boolean` | `false` | If true, this tab is active by default |
- **Slots**: `default` (Content shown when tab is active).

#### `MultiTabs`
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

#### `KModal`
- **Purpose**: Centered overlay dialog managed via template refs.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `closeOnOutsideClick` | `boolean` | `true` | Whether to close when clicking the backdrop |
- **Usage**: Define a `ref` on the component to call its methods.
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

#### `KLoader`
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `loading` | `boolean` | `false` | `true`, `false` | Toggle visibility |
| `overlay` | `boolean` | `false` | `true`, `false` | Cover parent container |
| `size` | `string` | `'medium'` | `'small'`, `'medium'`, `'large'` | Spinner dimensions |

#### `KTooltip`
- **Purpose**: Hover-activated informational overlay.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `text` | `string` | `''` | Any string | Plain text contents of the tooltip |
| `position` | `string` | `'top'` | `'top'`, `'bottom'`, `'left'`, `'right'` | Tooltip placement relative to the trigger element |
| `disabled` | `boolean` | `false` | `true`, `false` | Disable tooltip trigger |
- **Slots**: `default` (Trigger element), `content` (Optional custom tooltip text/markup).

---

### 2.2. Form & Input Components

#### `KButton`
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

#### `KTextbox` / `KTextarea`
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

#### `KCheckbox` / `KRadiobox`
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

#### `KSlider` / `KRangeSlider`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `number` | `0` | (**Slider**) Current value |
| `v-model:minValue` | `number` | `0` | (**Range**) Min bound |
| `v-model:maxValue` | `number` | `100` | (**Range**) Max bound |
| `min` | `number` | `0` | Minimum possible value |
| `max` | `number` | `100` | Maximum possible value |
| `step` | `number` | `1` | Increment step |

#### `KMaskTextbox`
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

#### `KCombobox`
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
| `closeOnSelect` | `boolean` | `false` | Auto-close dropdown on selection |
| `maxSelectedDisplay`| `number \| string \| boolean` | `false` | Max items to show in chip format (useful in `multiSelect` to limit chip layout growth and prevent UI overflow; displays `+N` for overflow items) |
| `disabled` | `boolean` | `false` | Disable interaction |
| `placeholder` | `string` | `'select'` | Ghost text |
| `visibleFields` | `string[]` | `null` | Fields to display in dropdown |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state |
| `validationText`| `string` | `''` | message to display below input |

#### `KCompositeInput`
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

#### `KDropdown`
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

#### `KDatePicker` / `KHourPicker` / `KDateTimePicker`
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
| `calendarMarkedDays`| `IMarkedDay[]` | `[]` | Event dots on calendar |
| `calendarDefinedDays`| `IDefinedDay[]`| `[]` | Styling for specific days |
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

#### 2.2.1 Calendar Customization (Shared)
`KDatePicker`, `KDateTimePicker`, and `KCalendar` all support advanced customization via these props:
- **`calendarMarkedDays`**: Highlighting specific dates with dots.
- **`calendarDefinedDays`**: Applying custom styles (e.g., coloring weekends) or disabling specific days.

---

### 2.3. Data & Advanced Display

#### `KDatatable`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data engine |
| `visibleFields` | `string[]` | `null` | Array of keys to show (null = all) |
| `columnHeaders` | `Record<string, string>` | `{}` | Maps field keys to human-readable labels |
| `columnWidths` | `Record<string, string>` | `{}` | Maps field keys to CSS widths |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `multiSelect` | `boolean` | `false` | Enable row checkboxes |
| `selectable` | `boolean` | `false` | Enable row clicking for selection |
| `idKey` | `string` | `'id'` | Unique identifier field |
| `noDataText` | `string` | `'No data found'` | Message when dataset is empty |
| `emptyStateText` | `string` | `'no result'` | Message when dataset is empty |
| `emptyFilterStateText`| `string` | `'no result found for filter'` | Message when filtered dataset is empty |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#cell-[field]` | `{ row: any, value: any }` | Custom cell renderer |
| `#header-[field]`| `{ field: string }` | Custom header renderer |

#### `KCalendar`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `view` | `string` | `'month'` | `'month'` or `'week'` |
| `viewCount` | `number` | `1` | Number of months/weeks shown |
| `day` | `Date \| string`| `new Date()` | Active focus date |
| `markedDays` | `IMarkedDay[]` | `[]` | Events/Dots config |
| `definedDays` | `IDefinedDay[]` | `[]` | Styling for specific days |
- **Events**: `@dayClicked(date: Date, marked: IMarkedDay[])`

#### `KGantt`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Resource data source |
| `columns` | `ITreeViewColumn[]`| **Required** | Left-side resource columns |
| `startDate` | `Date \| string` | Now - 15d | Timeline start |
| `endDate` | `Date \| string` | Now + 45d | Timeline end |
| `mode` | `string` | `'date'` | `'date'` or `'numeric'` |
| `snapTo` | `string` | `'day'` | Drag snapping |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `idKey` | `string` | `'id'` | Unique identifier field |

#### `KPagination`
- **Props**: `dataProvider` (Required). Synchronizes with the provider's `currentPage` and `pageSize`.

#### `KDataIterator`
- **Purpose**: Flexible list iterator with support for custom row templates, pagination, and bulk actions.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Reactive data engine |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action buttons |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `visibleFields` | `string[]` | `null` | Array of keys to expose |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `search` | `string` | `''` | Search string (maps to provider filter in consumer) |
| `itemsPerPage` | `number` | `10` | Items per page |
| `page` | `number` | `1` | Current page |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#row` | `{ row: any, rowActions: any[] }` | Custom template for each data item |

---

### 2.4. Trees & Navigation

#### `KTreeView`
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Must be a Tree provider |
| `columns` | `ITreeViewColumn[]`| **Required** | Column definitions |
| `treeColumnIndex` | `number` | `0` | Which column gets the expander |
| `idKey` | `string` | `'id'` | Unique ID field |
| `parentKey` | `string` | `'parentId'` | Parent reference field |
| `expandedByDefault`| `boolean` | `false` | Whether branch nodes are expanded by default |
| `rowActions` | `IKDatatableAction[]` | `[]` | Per-row action menu |
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows |
| `loading` | `boolean` | `false` | Manual loading state toggle |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `selectable` | `boolean` | `false` | Enable node clicking for selection |
| `searchtext` | `string` | `''` | Live filtering text |

#### `KTree`
- **Purpose**: Hierarchical data display with toggle support.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider` | **Required** | Must be a tree-capable provider |
| `labelField` | `string` | `'name'` | Field to display as label |
| `iconField` | `string` | `'icon'` | Field for node icon name |
| `disabled` | `boolean` | `false` | Disable interactions |
| `multiSelect` | `boolean` | `false` | Enable node checkboxes |
| `isNodeSelected`| `Function` | `() => false` | Custom selection logic handler |
| `selectable` | `boolean` | `false` | Enable node clicking for selection |
| `searchtext` | `string` | `''` | Live filtering text |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#item` | `{ node: ITreeNode, data: any }` | Custom content for EACH node |
| `#default` | `{ node: ITreeNode, data: any }` | Fallback for `#item` slot |

#### `KTreePicker`
- **Purpose**: Dropdown component containing a searchable `KTree`.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `v-model` | `any` | `null` | Selected node(s) |
| `v-model:isOptionsOpen` | `boolean` | `false` | Controls the visibility of the dropdown |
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
- **Slots**: Forwards all slots to its internal `KTree` (e.g., `#item`, `#default`).

#### `KHourSelect`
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

#### `KSearchTree`
- **Purpose**: Preset-resolved searchable tree component. Props and slots are forwarded to the active preset's `KSearchTree` implementation.

#### `KSearchTreeDropdown`
- **Purpose**: Dropdown wrapper around `KSearchTree`. Props and slots are forwarded to the active preset's `KSearchTreeDropdown` implementation.

#### `KContextMenu`
- **Purpose**: Right-click popup actions positioned at specific coordinates. Teleports its content to avoid overflow issues.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model:isOpen` | `boolean` | `false` | Controls the visibility of the context menu |
| `x` | `number` | `0` | The horizontal coordinate (clientX) where the menu should open |
| `y` | `number` | `0` | The vertical coordinate (clientY) where the menu should open |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
- **Slots**: `default` (List of actions or content to display).

---

### 2.5. Feedback & Utilities

#### `KIcon`
- **Props**: `iconname` (Required), `width`, `height`, `rotate`.
- **Available Icons**: `'close'`, `'search'`, `'chevron'`, `'calendar'`, `'folder'`, `'file'`, `'home'`, `'arrow-left'`, `'arrow-right'`, `'arrow-up'`, `'arrow-down'`, `'plus'`, `'minus'`, `'multiply'`, `'divide'`, `'info'`, `'mail'`, `'type'`, `'hash'`, `'user'`, `'check'`, `'settings'`, `'trash'`, `'edit'`, `'menu'`, `'more-vertical'`, `'warning'`, `'eye'`, `'eye-off'`, `'logout'`, `'refresh'`, `'download'`, `'upload'`, `'link'`, `'bell'`, `'phone'`, `'message-square'`, `'star'`, `'heart'`, `'shopping-bag'`, `'share'`, `'lock'`, `'map-pin'`, `'copy'`, `'external-link'`, `'clock'`, `'camera'`, `'image'`.
- **Styling**: Icons inherit their primary color from `currentColor` (set via CSS `color`). For complex icons with secondary layers (e.g. `calendar`), define the `--icon-secondary` CSS variable (e.g., `--icon-secondary: var(--primary-900);`).

#### `KAlert`
- **Purpose**: Simple notification banner.

#### `KToast`
- **Purpose**: Temporary notification or informative message that can auto-hide.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | Controls visibility |
| `text` | `string` | `''` | Message content |
| `timeout` | `number` | `3000` | Auto-hide delay (ms). 0 to disable. |
| `teleport` | `boolean` | `false` | Teleport to body (fixed top-right) |
| `type` | `string` | `'info'` | `'primary'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'error'`, `'default'` |
- **Slots**: `default` (overrides `text` prop).
- **Events**: `@close`, `@update:modelValue`.

#### `KBulkActions`
- **Purpose**: Container for performing operations on multiple selected rows.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bulkActions` | `IKDatatableAction[]` | **Required** | Defined actions |
| `selectedRows` | `any[]` | **Required** | Current selection array |
| `selectAll` | `boolean` | `false` | Global selection state |

---

### 2.6. Customizing with Scoped Slots (Pug Examples)
Many components expose data to their slots using scoped variables.

#### `KTree` Item Customization
```pug
KTree(:dataProvider="myProvider")
  template(#item="{ data, node }")
    KGrid(align="center")
      KIcon(:iconname="data.type === 'folder' ? 'folder' : 'file'")
      span {{ data.name }}
      span.badge(v-if="node.hasChildren") {{ node.depth }}
```

#### `KDatatable` Cell Customization
```pug
KDatatable(:dataProvider="myProvider" :visibleFields="['id', 'status']")
  template(#cell-id="{ value }")
    span(style="color: red") # {{ value }}
  
  template(#cell-status="{ row, value }")
    KIcon(:iconname="value === 'success' ? 'check' : 'close'")
    span {{ value }}
```

---

## 3. Data Management Architecture (@katlux/providers)

### 3.1. Core Types & Key Interfaces

| Interface / Enum | Purpose | Key Properties / Values |
| --- | --- | --- |
| `EDataFilterOperator` | Available filter operators | `Equal` (`==`), `NotEqual` (`!=`), `GreaterThan` (`>`), `LessThan` (`<`), `GreaterThanOrEqual` (`>=`), `LessThanOrEqual` (`<=`), `In`, `NotIn`, `And`, `Or`, `Nand`, `Nor` |
| `IDataFilter` | Structured filter query | `{ operator: EDataFilterOperator, field: string \| IDataFilter[], active: boolean }` |
| `IDataSort` | Sorting configuration | `{ field: string, direction: 'asc' \| 'desc' }` |
| `IDataResult` | Standardized API response | `{ rowCount: number, rows: any[] }` |
| `ECacheStrategy` | Caching persistence tiers | `Memory`, `Session`, `LocalStorage`, `IndexedDB`, `Cookie`, `Application` |
| `IDataProviderOptions` | Constructor configuration | See table in §3.2 |
| `IKDatatableAction` | Row/Bulk action config | `{ label: string, action: Function, icon?: string, iconOnly?: boolean, type?: string, visible?: Function }` |
| `ITreeNode` | Tree node wrapper | `{ data: any, id: any, parentId: any, depth: number, hasChildren: boolean, isExpanded: boolean }` |
| `ICompositeItem`| Composite input pair | `{ selection: any, value: any }` (e.g. `{ selection: 'en', value: 'Hello' }`) |

---

### 3.2. Base Class: `ADataProvider`
All providers inherit these reactive properties and standard methods.

#### Constructor Options (`IDataProviderOptions`)
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `filter` | `IDataFilter` | `null` | Initial filter configuration |
| `sortList` | `IDataSort[]` | `[]` | Initial sort configuration |
| `pageSize` | `number` | `10` | Items per page |
| `currentPage` | `number` | `1` | Starting page |
| `SSR` | `boolean` | `false` | Server-side rendering flag |
| `urlPageParam` | `string` | `undefined` | URL query key for page sync (e.g. `'p'`) |
| `cacheStrategy` | `ECacheStrategy` | `undefined` | Persistence engine |
| `cacheLifetime` | `number` | `undefined` | Cache expiration in milliseconds |
| `deduplicate` | `boolean` | `true` | Deduplicate in-flight requests |
| `nuxtApp` | `any` | `undefined` | Nuxt app instance for SSR cookie forwarding |
| `refreshOnMutation` | `boolean` | `true` | Reload data after `create`/`update`/`delete` |

#### Reactive Properties (Refs)
- **`pageData`**: `Ref<any[]>` - Current visible slice of data.
- **`rowCount`**: `Ref<number>` - Total results (filtered count or server total).
- **`loading`**: `Ref<boolean>` - Active data operation status.
- **`currentPage`**: `Ref<number>` - Active page index (1-based).
- **`pageSize`**: `Ref<number>` - Items per page.
- **`filter`**: `Ref<IDataFilter | null>` - Active filter configuration.
- **`sortList`**: `Ref<IDataSort[]>` - Active multi-column sort array.
- **`selectedRows`**: `Ref<any[]>` - Array of currently selected items.
- **`selectAll`**: `Ref<boolean>` - Global selection toggle state.
- **`urlPageParam`**: `Ref<string>` - URL query key for pagination (e.g., `'p'`).
- **`SSR`**: `Ref<boolean>` - Server-side rendering flag.

#### Methods
- **`setFilter(filter: IDataFilter | null)`**: Updates filter and resets to page 1.
- **`setSortList(sort: IDataSort[])`**: Updates sorting and resets to page 1.
- **`setCurrentPage(page: number)`**: Direct page navigation.
- **`setPageSize(size: number)`**: Updates items per page; resets to page 1.
- **`loadPageData(options?)`**: (Abstract) Core logic for data retrieval. Supports `{ disableCache: true }` in most implementations to force a fresh fetch.
- **`refresh(hardRefresh?: boolean)`**: Re-runs the last request and reloads data. Cache will only be overridden if `hardRefresh` parameter is true.

---

### 3.3. Client-Side Data Providers

#### `CFlatClientDataProvider`
Manages local arrays with client-side logic.
- **`setData(data: any[])`**: Loads the raw dataset into the provider.
- **`allData`**: `Ref<any[]>` - The complete, unfiltered source dataset.
- **`setFilter(filter: IDataFilter | null)`**: Applies a structured filter to the local dataset. Filtering is executed client-side using `useFilterLogic()`. Resets to page 1.
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

#### `CTreeClientDataProvider`
Builds and manages reactive trees from flat arrays.
- **Constructor Options (`ITreeDataProviderOptions`)**:
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `idKey` | `string` | `'id'` | Unique identifier field |
| `parentKey` | `string` | `'parentId'`| Parent reference field |
| `expandedByDefault`| `boolean` | `false` | Initial node state |
| `paginateBy` | `string` | `'all'` | `'all'` (flat) or `'root'` (hierarchical) |
- **`setFilter(filter: IDataFilter | null)`**: Applies a structured filter across the tree nodes client-side. Matching child nodes automatically expand their parent ancestors. Resets to page 1.
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

#### `CAPIFlatClientDataProvider` / `CAPITreeClientDataProvider`
Specialized versions that fetch a dataset **once** from an API and then manage it locally as flat or tree data.
- **Purpose**: Ideal for small-to-medium datasets that need local filtering/sorting after an initial fetch.
- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `setAPIUrl(url)` | `string` | Sets endpoint and triggers initial fetch |
| `refresh(hardRefresh?)`| `boolean` | Manually refetch the entire dataset. Cache will only be overridden if `hardRefresh` parameter is true. |
| `setFilter(filter)` | `IDataFilter \| null` | Applies a structured filter to the locally cached dataset. Filtering runs client-side via `useFilterLogic()`. Resets to page 1. |
| `create(item)` | `any` | POST to API and update local state |
| `update(item)` | `any` | PUT to API and update local item |
| `delete(items)` | `any[]` | DELETE from API and remove locally |
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

#### Tree-Specific methods (Client Providers)
Available on `CTreeClientDataProvider` and `CAPITreeClientDataProvider`:
| Method | Params | Description |
| --- | --- | --- |
| `toggleNode(id)` | `string\|number` | Toggles node expansion |
| `expandAll()` | None | Expands all branch nodes |
| `collapseAll()` | None | Collapses the entire tree |
| `getNode(id)` | `string\|number` | Returns `ITreeNode` wrapper |
| `getChildren(id)`| `string\|number` | Returns child `ITreeNode` array |
| `isExpanded(id)` | `string\|number` | Returns current expansion state |

---

### 3.4. Server-Side Data Providers (API)

#### `CAPIFlatServerDataProvider` / `CAPITreeServerDataProvider`
Handle full API integration with automatic query generation. Pagination, filtering, and sorting are executed on the server via query parameters.

- **`setAPIUrl(url: string)`**: Sets the endpoint and triggers initial load.
- **`apiUrl`**: `Ref<string>` - The active API endpoint.

| Provider Option | Type | Description |
| --- | --- | --- |
| `cacheStrategy` | `ECacheStrategy`| Persistence engine for this provider |
| `cacheLifetime` | `number` | Expiration in milliseconds |
| `refreshOnMutation`| `boolean` | Reload data after `delete`/`update` (Default: true) |

- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `refresh(hardRefresh?)`| `boolean` | Manual trigger for reload. Cache will only be overridden if `hardRefresh` parameter is true. |
| `loadPageData(opts)` | `{ disableCache?: boolean }` | Core logic for data retrieval |
| `create(item)` | `any` | Async POST request to creation endpoint |
| `update(item)` | `any` | Async PUT request to update endpoint |
| `delete(items)` | `any[]` | Async batch deletion via endpoint |

#### `CFlatServerDataProvider` / `CTreeServerDataProvider`
Handler-based providers that delegate data fetching to a custom function.
- **Purpose**: Use when API requests need custom logic, non-standard formats, or multiple-source aggregation.
- **`setPageDataHandler(handler)`**: Sets the async function responsible for returning data.
- **Handler Signature**: `(page, size, filter, sort[, treeParams]) => Promise<IDataResult>`
- **Tree Persistence**: `CTreeServerDataProvider` automatically syncs `expandedNodes` with the server via the handler.

---

### 3.5. Infrastructure Providers

#### `RequestProvider`
The core engine for all HTTP communication, supporting queuing, deduplication, and caching.
- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `registerRequest<T>(url, opts)` | `string, IRequestOptions` | Queues and executes a request with deduplication |
| `setCacheProvider(provider)` | `ACacheProvider \| ECacheStrategy` | Configures global caching strategy |
| `setCacheLifetime(ms)` | `number` | Sets default global expiration (milliseconds) |
| `setDeduplicate(bool)` | `boolean` | Toggle request deduplication |
| `onDataReceived(cb)` | `(data: any) => void` | Registers a callback triggered when data is successfully received |
| `refresh(hardRefresh)` | `boolean` | Re-runs the last request. Cache will only be overridden if `hardRefresh` parameter is true. |

- **Constructor**: `new RequestProvider(provider?, lifetime?, deduplicate?)`
  - `provider`: `ACacheProvider | ECacheStrategy` — optional default cache backend
  - `lifetime`: `number` — optional default cache lifetime in ms
  - `deduplicate`: `boolean` — optional deduplication toggle (default `true`)

- **`IRequestOptions` Properties**:
| Property | Type | Description |
| --- | --- | --- |
| `method` | `string` | HTTP method (`'GET'`, `'POST'`, `'PUT'`, `'DELETE'`, `'PATCH'`. Default: `'GET'`) |
| `body` | `any` | Request body data |
| `query` | `Record<string, any>` | URL query parameters |
| `headers` | `Record<string, string>` | Custom HTTP headers |
| `cacheStrategy` | `ECacheStrategy` | Override global strategy for this request |
| `lifetime` | `number` | Override global expiration for this request |
| `key` | `string` | Custom unique key for caching/deduplication |
| `cacheKey` | `string` | Namespace/context key for shared cache storage |
| `deduplicate` | `boolean` | Override global deduplication setting |
| `disableCache` | `boolean` | Explicitly override cache for this request |
| `nuxtApp` | `any` | Nuxt app instance — enables SSR cookie forwarding via h3 |

#### `CacheProvider` (Interface: `ACacheProvider`)
Standard interface for persistence strategies. **Note**: `ACacheProvider` is an abstract class and cannot be instantiated with `new`.

- **`CacheProviderFactory`**: The primary way to obtain a cache provider instance.
  - `CacheProviderFactory.getProvider(strategy: ECacheStrategy)`: Returns the singleton instance for the specified strategy.
- **Direct Access**: Individual providers (e.g., `CMemoryCache`, `CLocalStorageCache`) can also be accessed via their static `getInstance()` method.

> [!NOTE]
> All `CacheProvider` methods are asynchronous and return a **Promise**. This is required to support non-blocking storage engines like **IndexedDB**.

- **Supported Strategies**: 
  - `Memory`: In-memory storage (cleared on page reload).
  - `Session`: `sessionStorage` (persistent for current tab). **Note:** Due to Nuxt hydration, if the session strategy is used on the client side, it becomes a **client-side session** and is not securely confined to the server.
  - `LocalStorage`: `localStorage` (persistent across sessions).
  - `IndexedDB`: `indexedDB` (large-scale client-side storage).
  - `Cookie`: Browser cookies (useful for server-side access).
  - `Application`: Shared Nuxt-level state.
- **Methods (All return `Promise`)**:
| Method | Params | Description |
| --- | --- | --- |
| `get<T>(key)` | `string` | Retrieves cached value |
| `set<T>(key, val, life)`| `string, any, number`| Persists value with lifetime (ms) |
| `remove(key)` | `string` | Evicts specific entry |
| `removeByPrefix(pre)`| `string` | Bulk eviction (e.g., by resource URL) |
| `getRemainingTime(key)`| `string` | Returns remaining TTL in ms |
| `cleanupExpired()` | None | Purges stale entries |
| `getKeyList()` | None | Returns all active cache keys |

---

### 3.7. Auto-Imported Composables

These composables are globally available in any Nuxt app that installs `@katlux/toolkit`. No import needed.

#### `useFilterLogic()`
The same filter engine used internally by client-side data providers. Useful for custom filtering logic.
```typescript
const { evaluateFilter, filterData, filterTreeData } = useFilterLogic()

// Filter a flat array
const { results } = filterData(myArray, myFilter)

// Filter a flat array representing a tree
const { results, expandedNodes } = filterData(myArray, myFilter, {
  treeOptions: { idKey: 'id', parentKey: 'parentId' }
})
```

#### `useSortLogic()`
The same stable merge-sort engine used internally by client-side providers.
```typescript
const { sortData } = useSortLogic()
const sorted = sortData([{ field: 'name', direction: 'asc' }], myArray)
```

#### `useDebounce(callback, delay)`
Returns a debounced version of any function.
```typescript
const debouncedSearch = useDebounce((text: string) => { /* ... */ }, 300)
```

#### `useRemainingTime()`
Returns remaining TTL for a cache key. See `ACacheProvider.getRemainingTime(key)`.

#### `useTemplate(options)`
Reactive template resolution for components.
```typescript
const { metadata, isCustomTemplate, templateName, refreshTemplate } = useTemplate({
  componentName: 'KButton',
  fallbackToDefault: true
})
```

#### `usePresetComponent(name, defaultComponent)`
Resolves which preset component implementation to render for a given component name. Used internally by all global components.

---

### 3.8. API Communication Protocol (Server-Side)
When using `CAPIFlatServerDataProvider` or `CAPITreeServerDataProvider`, the requested URL will include the following query string parameters.

#### Standard Parameters (Flat & Tree)
| Parameter | Type | Description |
| --- | --- | --- |
| `pageNumber` | `number` | Current 1-based page index |
| `pageSize` | `number` | Items per page (0 = no pagination) |
| `filter` | `JSON` | Serialized `IDataFilter` object |
| `sortList` | `JSON` | Serialized `IDataSort[]` array |

#### Tree-Specific Parameters
| Parameter | Type | Description |
| --- | --- | --- |
| `expandedNodes` | `JSON` | Stringified array of expanded node IDs |
| `parentKey` | `string` | Field key for ancestor reference |
| `idKey` | `string` | Field key for unique identifier |
| `paginateBy` | `string` | `'all'` or `'root'` |
| `expandedByDefault`| `boolean` | Initial expansion state |

#### Filter JSON Structure Example
```json
{
  "operator": "in",
  "field": { "product_name": "mont" },
  "active": true
}
```

#### Complex Filter (OR) Example
```json
{
  "operator": "or",
  "field": [
    { "operator": "==", "field": { "status": "active" }, "active": true },
    { "operator": "==", "field": { "priority": "high" }, "active": true }
  ],
  "active": true
}
```

---

## 4. Development Standards

1. **Template**: Always use **Pug** (`lang="pug"`).
2. **Indentation**: Use **Tabs**.
3. **Pug Tip**: Use `v-pre` on code blocks: `pre(v-pre) code {{ content }}`.
4. **Binding**: Bind DataProviders: `KDatatable(:dataProvider="myProvider")`.

### Monorepo Development Workflow

The project is a monorepo with apps under `apps/` and packages under `packages/`.

```bash
# Start the showcase dev server
cd apps/showcase && npm run dev
# OR from root (if workspace script is configured)
npm run dev
```

In dev mode, the showcase's `nuxt.config.ts` aliases `@katlux/*` package imports directly to their source `src/` directories (bypassing `dist/`). These aliases are **only active in development** (`process.env.NODE_ENV !== 'production'`) and should never appear in a consuming app's config.

```bash
# Build an individual package before publishing
cd packages/katlux-toolkit && npm run build
cd packages/katlux-providers && npm run build
```

```bash
# Publish packages to the beta npm tag
node publish-beta.mjs
```

### Preset System

Katlux uses a **preset** system to allow full visual customization without forking components. Each component has a `*.global.vue` wrapper that delegates rendering to a preset-specific implementation via `usePresetComponent()`.

#### How Presets Are Activated

Set the active preset in `app.config.ts`:

```typescript
export default defineAppConfig({
	katluxToolkit: {
		// Single preset (string)
		activePreset: 'modern',

		// OR: Multi-preset stack (priority array — leftmost wins)
		activePreset: ['dark', 'modern'],
	},
})
```

#### Override Priority Stack

When `activePreset` is an **array**, presets are applied as a **priority stack** — the **leftmost entry has the highest priority** and can override any component from the presets to its right.

```
activePreset: ['dark', 'modern']
```

For each component, the resolution order is:
1. **`dark`** preset — if it defines the component, use it. Done.
2. **`modern`** preset — if `dark` did not define the component, check here.
3. **`default`** preset — built-in fallback, always available.

This means: if `dark` only overrides `KButton` and `KPanel`, then `KCombobox` will transparently come from `modern`, and any component not in `modern` falls back to `default`. No configuration is needed for this behavior — it is automatic.

**Visual representation**:
```
┌────────────────────────────────────────────────────────┐
│  activePreset: ['my-brand', 'dark', 'modern']          │
├──────────────┬──────────────┬──────────────┬───────────┤
│  my-brand    │  dark        │  modern      │  default  │
│  (highest)   │              │              │ (lowest)  │
├──────────────┴──────────────┴──────────────┴───────────┤
│  KButton resolved from:                                │
│   my-brand has it? → YES → use my-brand's KButton      │
│   dark has it?     → fallback skipped                  │
│                                                        │
│  KCombobox resolved from:                              │
│   my-brand has it? → NO                                │
│   dark has it?     → YES → use dark's KCombobox        │
│                                                        │
│  KCalendar resolved from:                              │
│   my-brand → NO, dark → NO, modern → YES               │
│   → use modern's KCalendar                             │
└────────────────────────────────────────────────────────┘
```

#### Creating a Custom Preset (Partial Override)

A custom preset does **not** need to implement every component. It only needs to include the components you want to customize. All other components will fall through to the next preset in the stack.

**Step 1 — Create the preset directory** inside the project's `presets/` folder (or `app/presets/`):

```
presets/
└── my-brand/
    ├── assets/
    │   └── css-variables.css    ← (Optional) Theme CSS variables / tokens
    └── components/
        ├── KButton/
        │   └── KButton.vue       ← Component override
        └── KPanel/
            └── KPanel.vue
```

> [!NOTE]
> **Static CSS Variables File (`assets/css-variables.css`)**:
> If your custom preset defines custom CSS variables or color themes (e.g. `--primary-500`, `--font-color-primary`), place them in `presets/<preset-name>/assets/css-variables.css` (or `.scss`).
> `@katlux/toolkit` **automatically discovers and injects** this stylesheet into the application — no manual `nuxt.config.ts` setup required!

**Step 2 — Activate your custom preset** in `app.config.ts`:

```typescript
// app.config.ts
export default defineAppConfig({
	katluxToolkit: {
		presetList: [
			{ name: 'Default', value: 'default' },
			{ name: 'Modern', value: 'modern' },
			{ name: 'Dark', value: 'dark' },
			{ name: 'My Brand (Dark base)', value: ['my-brand', 'dark'] },
		],
		// 'my-brand' overrides KButton & KPanel;
		// everything else falls back to 'dark', then 'default'
		activePreset: ['my-brand', 'dark'],
	},
})
```

#### Custom Preset Component File Format

Each component override is a standard Vue 3 SFC located at `presets/<preset-name>/components/<ComponentName>/<ComponentName>.vue`. It receives all the same props as the built-in component and must implement the same public contract (props, slots, emits):

```vue
<!-- presets/my-brand/components/KButton/KButton.vue -->
<template lang="pug">
button.KButton.my-brand(:class="buttonClasses" @click="onClick")
  slot
</template>

<script lang="ts" setup>
defineProps<{
  buttonClasses: any
  onClick: (e: MouseEvent) => void
  // ... same props as the default KButton template
}>()
</script>

<style lang="scss" scoped>
.KButton.my-brand {
  background: var(--button-bg-primary);
  border-radius: var(--border-radius-md);
  padding: var(--gap-sm) var(--gap-md);
}
</style>
```

> [!NOTE]
> Custom preset component files are **case-sensitive**. The folder name and file name must exactly match the component name (e.g., `KButton/KButton.vue`). Component-level props come from the internal logic layer — inspect the built-in default preset for the canonical prop list.

#### Switching Presets at Runtime

Presets can be switched programmatically without a page reload (though some visual updates may require a refresh):

```typescript
const appConfig = useAppConfig()

// Switch to a single preset
appConfig.katluxToolkit.activePreset = 'modern'

// Switch to a preset stack
appConfig.katluxToolkit.activePreset = ['dark', 'modern']
```

#### Built-in Preset Packages

| Preset Value | Package | Description |
| --- | --- | --- |
| `'default'` | _(built into `@katlux/toolkit`)_ | The baseline preset; always available as a final fallback |
| `'modern'` | `@katlux/preset-modern` | Clean modern design with gradients and smooth animations |
| `'dark'` | `@katlux/preset-dark` | Sleek dark mode styling |

Install preset packages as needed:
```bash
npm install @katlux/preset-modern@alpha
npm install @katlux/preset-dark@alpha
```

---

## 5. CSS Custom Properties / Design Tokens Reference

Katlux Toolkit uses CSS Custom Properties (`var(--variable-name)`) scoped to `[data-preset]` root selectors for dynamic, runtime theming. **Never use hardcoded hex colors or arbitrary px values in components; always use these semantic tokens.**

### 5.1. Color Tokens

| Category | Variable Name | Description |
| --- | --- | --- |
| **Primary** | `--primary-100`, `--primary-300`, `--primary-500`, `--primary-700`, `--primary-900` | Lightest to darkest primary brand shades |
| **Accent** | `--accent-100`, `--accent-300`, `--accent-500`, `--accent-700`, `--accent-900` | Lightest to darkest accent shades |
| **Neutral Scale** | `--neutral-50`, `--neutral-100`, `--neutral-200`, `--neutral-300`, `--neutral-400`, `--neutral-500`, `--neutral-600`, `--neutral-700`, `--neutral-800`, `--neutral-900` | Neutral surface, border, and text shades |
| **Yellow Palette** | `--yellow-100`, `--yellow-300`, `--yellow-500`, `--yellow-700`, `--yellow-900` | Extended yellow color ramp |
| **Red Palette** | `--red-100`, `--red-300`, `--red-500`, `--red-700`, `--red-900` | Extended red color ramp |
| **Blue Palette** | `--blue-100`, `--blue-300`, `--blue-500`, `--blue-700`, `--blue-900` | Extended blue color ramp |
| **Pink Palette** | `--pink-100`, `--pink-300`, `--pink-500`, `--pink-700`, `--pink-900` | Extended pink color ramp |
| **Cyan Palette** | `--cyan-100`, `--cyan-300`, `--cyan-500`, `--cyan-700`, `--cyan-900` | Extended cyan color ramp |
| **Green Palette** | `--green-100`, `--green-300`, `--green-500`, `--green-700`, `--green-900` | Extended green color ramp |
| **Semantic Status** | `--success-color`, `--success-color-light`, `--warning-color`, `--warning-color-light`, `--error-color`, `--error-color-light`, `--info-color`, `--info-color-light` | Feedback and status indicator colors |
| **Font Colors** | `--font-color-primary`, `--font-color-secondary`, `--font-color-heading`, `--font-color-light` | Theme-aware text colors |
| **Surface & Borders**| `--background-color`, `--background-color-light`, `--background-color-medium`, `--background-color-dark`, `--border-color-light`, `--border-color-medium`, `--border-color-dark` | Surface backgrounds and structural border dividers |

### 5.2. Typography, Spacing & Layout Tokens

| Category | Variable Name | Description |
| --- | --- | --- |
| **Typography** | `--font-family`, `--font-family-mono` | Main and monospace font stacks |
| **Font Sizes** | `--font-size-xs`, `--font-size-sm`, `--font-size-md`, `--font-size-lg`, `--font-size-xl` | Text sizes (`10px` / `12px` / `14px` / `16px` / `18px` default) |
| **Font Weights** | `--font-weight-normal`, `--font-weight-medium`, `--font-weight-semibold`, `--font-weight-bold` | Font weights (`400` / `500` / `600` / `700`) |
| **Gaps & Spacing** | `--gap-sm`, `--gap-md`, `--gap-lg`, `--gap-xl`, `--grid-gap`, `--component-gap` | Uniform layout and component spacing |
| **Layout** | `--layout-header-height`, `--layout-header-bg`, `--layout-sidebar-width`, `--layout-sidebar-bg`, `--layout-content-bg` | Core layout container geometry and backgrounds |

### 5.3. Component-Specific Tokens

| Category | Variable Name | Description |
| --- | --- | --- |
| **Radii & Shadows** | `--border-radius-sm`, `--border-radius-md`, `--border-radius-lg`, `--border-radius-xl`, `--border-radius-full`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-xl` | Border rounding and depth elevation shadows |
| **Buttons** | `--button-bg-default`, `--button-text-default`, `--button-hover-bg-default`, `--button-bg-primary`, `--button-text-primary`, `--button-hover-bg-primary`, `--button-bg-success`, `--button-bg-warning`, `--button-bg-danger`, `--button-bg-info`, `--button-bg-light`, `--button-bg-dark` (and corresponding `--button-text-*`, `--button-hover-bg-*`) | Button variants and states |
| **Panels & Modals** | `--panel-bg-default`, `--panel-header-bg-default`, `--panel-footer-bg-default`, `--panel-bg-primary`, `--panel-bg-success`, `--panel-bg-warning`, `--panel-bg-danger`, `--panel-bg-info`, `--modal-overlay-bg` | Panel headers, footers, and modal backdrops |
| **Form Inputs** | `--input-bg`, `--input-border-color`, `--input-hover-border-color`, `--input-focus-border-color`, `--input-height`, `--input-button-bg`, `--checkbox-bg`, `--checkbox-checked-bg`, `--checkbox-border-color` | Textboxes, textareas, comboboxes, and checkboxes |
| **Datatables** | `--table-border-color`, `--table-header-bg`, `--table-header-color`, `--table-row-bg`, `--table-row-alt-bg`, `--table-row-hover-bg`, `--table-row-selected-bg`, `--table-row-text-color` | Datatable headers, rows, alternating row colors, and selections |

### 5.4. Overriding Design Tokens

You can override design tokens globally within a preset or locally for specific component instances.

#### Global Preset Override
Redefine variables under the `[data-preset="preset-name"]` selector in your preset's `assets/scss/css-variables.scss`:

```scss
/* presets/modern/assets/scss/css-variables.scss */
[data-preset="modern"] {
  --primary-500: #8b5cf6;       // Custom primary brand color
  --border-radius-md: 12px;     // Custom card corner rounding
  --input-bg: #f1f5f9;         // Custom form field background
}
```

#### Component-Level Override
Apply scoped variable overrides directly to a CSS class or component container:

```scss
/* Scoped component override */
.custom-hero-card {
  --panel-bg-default: #1e293b;
  --font-color-primary: #ffffff;
  --button-bg-primary: #ec4899;
}
```


