# Katlux Toolkit: AI Implementation & Reference Guide

This document is the authoritative reference for AI assistants building applications with the Katlux Toolkit. It covers configuration, components, data management, and development standards.

> [!TIP]
> **Adding this guide to a project**: Run the following command inside any Katlux-powered project to install this reference file at `.agents/skills/KATLUX_AI_REFERENCE.md`:
> ```bash
> npx @katlux/toolkit katlux-add-ref
> ```
> Re-run at any time to update to the latest version.

## 1. Project Configuration & Development Standards

### Development Standards (Toolkit, Presets, Blocks)
1. **Mandatory Testing**: Every component (whether in `@katlux/toolkit`, presets, or blocks) requires unit and edge-case test coverage to guarantee full functionality and prevent regressions.
2. **Accessibility & WAI-ARIA**: All components implement appropriate WAI-ARIA roles (`role="dialog"`, `role="tablist"`, `role="grid"`, etc.), focus traps, keyboard navigation (`Enter`, `Space`, `Escape`), and accessible input clips (never `display: none` on interactive inputs).
3. **Translation-First Labels & Clean Props**: User-facing UI text, `aria-label`s, placeholders, empty state messages, button labels, and JS/TS strings use internationalization translation functions (`t('...')` / `:aria-label="t('...')"`). Avoid hardcoded English strings, static fallbacks (`|| ''`), or bloating props with extra label fields.
4. **CSS Variables Usage & Preset Selectors**: Styling properties (colors, fonts, sizes, borders, border-radii, shadows, gaps, margins, paddings, transitions) use CSS variables (e.g. `var(--primary-500)`, `var(--border-radius-md)`, `var(--component-gap)`). Preset root selectors use space-separated attribute selectors (`[data-preset~="preset-name"]`) rather than substring matching (`*=`). Avoid `!important` on preset theme rules to enable dynamic preset switching.
5. **No Deep Relative Imports**: Avoid deep relative imports (e.g. `../../../../composables/...`). Always use workspace or framework module aliases (such as `#toolkit/composables/...`, `#toolkit/components/...`, etc.) for clean, maintainable import paths.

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
> `@katlux/toolkit` automatically installs `@nuxtjs/i18n` with a minimal English default if it is not already present in the consumer's `modules` array. Katlux components rely on `nuxtApp.$t` for all user-facing labels and ARIA strings. If you need custom locales or translation files, add `'@nuxtjs/i18n'` with your own configuration to `modules` **before** `'@katlux/toolkit'` and the toolkit will skip its default installation.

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
| `@katlux/toolkit` | `0.1.1-alpha.120` | Core Nuxt module, UI toolkit, presets, and components | `npm install @katlux/toolkit@alpha` |
| `@katlux/providers` | `0.1.1-alpha.106` | Core data providers, client caching, and state structures | `npm install @katlux/providers@alpha` |
| `@katlux/preset-modern` | `0.1.1-alpha.97` | Modern design preset and styling variables | `npm install @katlux/preset-modern@alpha` |
| `@katlux/preset-dark` | `0.1.1-alpha.28` | Sleek Dark Mode design preset | `npm install @katlux/preset-dark@alpha` |
| `@katlux/block-charts` | `0.1.1-alpha.97` | Pre-built charting block components | `npm install @katlux/block-charts@alpha` |
| `@katlux/block-ecommerce` | `0.1.1-alpha.97` | Pre-built eCommerce block components | `npm install @katlux/block-ecommerce@alpha` |

> [!NOTE]
> Katlux packages are currently published under the `@alpha` tag on NPM. Always append `@alpha` or the specific version tag when adding dependencies.

---

## 2. Component Reference

### 2.1. Layout & Containers

#### `KLayout`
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

#### `KTabs` / `KTabItem`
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
  - Compliant with the **WAI-ARIA Tablist Pattern**:
    - Tab navigation container has `role="tablist"` and `:aria-label="t('Tab Navigation')"`.
    - Tab items have `role="tab"`, `:aria-selected="isOpen(index)"`, and roving `:tabindex="isOpen(index) ? 0 : -1"`.
    - `ArrowRight` / `ArrowLeft`: Cyclically shifts active tab index forward/backward, activates tab, transfers DOM focus, and smoothly scrolls the newly active tab button into view.
    - `Home` / `End`: Instantly activates first or last tab and shifts focus.
- **Example Usage (Pug)**:
```pug
// Two-Way Binding with v-model
KTabs(v-model="activeTab")
  KTabItem(title="Profile" value="profile")
    p Profile content
  KTabItem(title="Settings" value="settings")
    p Settings content
```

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

- **Usage**: Use two-way binding (`v-model="isOpen"`) or define a `ref` to call instance methods:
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
- **Slots**: `default` (Button label/content), `icon` (Optional custom icon slot, positioned inside the button or as icon-only content)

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

#### 2.2.1 Unified Calendar Customization Props (`markedDays` & `definedDays`)
All calendar-based components (`KCalendar`, `KDatePicker`, and `KDateTimePicker`) share a unified prop interface:
- **`markedDays`**: `IMarkedDay[]` *(default: `[]`)* — Highlighting specific dates with dots/badges.
- **`definedDays`**: `IDefinedDay[]` *(default: `[]`)* — Applying custom styles (e.g., coloring weekends) or disabling specific dates.

*(Note: `KHourPicker` is a time-only selector and does not accept calendar day props).*

#### 2.2.2 Form & Input Validation Architecture
Katlux provides a standardized, reactive validation system built directly into all form components (`KTextbox`, `KMaskTextbox`, `KTextarea`, `KCombobox`, `KRadiobox`, `KCheckbox`, `KDatePicker`, `KDateTimePicker`, `KTreePicker`, `KCompositeInput`).

##### Universal Validation Props
Every input component accepts:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state. Applies thematic border classes (`is-success`, `is-warning`, `is-error`) via active preset CSS variables. |
| `validationText` | `string` | `''` | User-facing feedback message displayed immediately below the input. Only visible when `validation` is `'success'`, `'warning'`, or `'error'`. |

##### Semantic States & Design Tokens
- **`null` (Clean / Default)**: Neutral state. Default input borders (`var(--border-color)`), no validation text rendered.
- **`'success'`**: Constraint met / verified. Accented with `var(--success-500)` and green feedback text.
- **`'warning'`**: Advisory condition (e.g. approaching character limit, weak password, or asynchronous check pending). Accented with `var(--warning-500)`.
- **`'error'`**: Constraint violated (e.g. required field empty, format failure, server conflict). Accented with `var(--danger-500)`.

##### Standard Implementation Patterns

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
| `bulkActions` | `IKDatatableAction[]` | `[]` | Global actions for selected rows. **Automatically enables multi-selection checkboxes** on rows and the header select-all toggle when provided |
| `cellSlots` | `Record<string, any>` | `undefined` | Custom cell slots map (alternative to template slots) |
| `headerSlots` | `Record<string, any>` | `undefined` | Custom header slots map (alternative to template slots) |
| `emptyStateText` | `string` | `'no result'` | Message when dataset is empty |
| `emptyFilterStateText`| `string` | `'no result found for filter'` | Message when filtered dataset is empty |
| `v-model:currentPage` / `currentPage` | `number` | `undefined` | Current page number with two-way sync to provider |
| `v-model:pageSize` / `pageSize` | `number` | `undefined` | Page size number with two-way sync to provider |
| `v-model:filter` / `filter` | `IDataFilter \| null` | `undefined` | Active filter object with two-way sync |
| `v-model:sortList` / `sortList` | `IDataSort[]` | `undefined` | Active sort definitions with two-way sync |
| `v-model:selectedRows` / `selectedRows`| `any[]` | `undefined` | Array of currently selected row objects |
| `v-model:selectAll` / `selectAll` | `boolean` | `undefined` | Header select-all boolean state |

- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:currentPage` | `(page: number)` | Emitted when page changes |
| `@update:pageSize` | `(size: number)` | Emitted when page size changes |
| `@update:filter` | `(filter: IDataFilter \| null)` | Emitted when filter changes |
| `@update:sortList` | `(sortList: IDataSort[])` | Emitted when sorting changes |
| `@update:selectAll` | `(all: boolean)` | Emitted when selectAll state changes |

> [!NOTE]
> **Row Selection & Checkboxes**: Multi-selection checkboxes on rows and the header select-all toggle are automatically activated whenever `:bulkActions` is passed with one or more action items. Selection state is automatically bound and synced to `dataProvider.selectedRows` and `dataProvider.selectAll`.
>
> **Mobile Responsiveness**: The datatable container provides native horizontal scrolling with touch scrolling support (`-webkit-overflow-scrolling: touch`) and `white-space: nowrap` on cells to prevent columns from collapsing awkwardly on small screens. Below `768px`, the table footer automatically stacks vertically to keep bulk actions and pagination cleanly separated.

- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `#cell-[field]` | `{ row: any, value: any }` | Custom cell renderer |
| `#header-[field]`| `{ field: string }` | Custom header renderer |

#### `KCalendar`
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

#### `KGantt`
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

#### `KPagination`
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

#### `KTree`
- **Purpose**: Hierarchical data display with toggle and search support.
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
| `v-model` / `v-model:selectedNode` / `selectedNode` | `any` | `null` | Selected node with two-way binding |
| `v-model:expandedNodes` / `expandedNodes` | `(string \| number)[]` | `[]` | Array of expanded node IDs with two-way binding |
| `v-model:searchtext` / `searchtext` | `string` | `''` | Live filtering search text with two-way binding |
- **Events / Emits**:
| Event | Payload | Description |
| --- | --- | --- |
| `@update:modelValue` | `node: any` | Emitted when selected node changes (`v-model`) |
| `@update:selectedNode` | `node: any` | Emitted when selected node changes (`v-model:selectedNode`) |
| `@update:expandedNodes`| `nodes: (string \| number)[]` | Emitted when node expands or collapses (`v-model:expandedNodes`) |
| `@update:searchtext` | `text: string` | Emitted when search text changes (`v-model:searchtext`) |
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
- **Keyboard Navigation & WAI-ARIA**:
  - Menu container is rendered with `role="menu"`, `aria-orientation="vertical"`, and `tabindex="-1"`.
  - Automatically focuses the first interactive item (`a`, `button`, `[role="menuitem"]`) upon opening.
  - `ArrowDown` / `ArrowUp`: Focus roving between menu items with cyclic wrapping.
  - `Home` / `End`: Focuses the first / last interactive menu item.
  - `Escape` / `Tab`: Dismisses the context menu and restores focus.

---

### 2.5. Feedback & Utilities

#### `KIcon`
- **Props**: `iconname` (Required), `width`, `height`, `rotate`.
- **Available Icons**: `'close'`, `'search'`, `'chevron'`, `'calendar'`, `'folder'`, `'file'`, `'home'`, `'arrow-left'`, `'arrow-right'`, `'arrow-up'`, `'arrow-down'`, `'plus'`, `'minus'`, `'multiply'`, `'divide'`, `'info'`, `'mail'`, `'type'`, `'hash'`, `'user'`, `'check'`, `'settings'`, `'trash'`, `'edit'`, `'menu'`, `'more-vertical'`, `'warning'`, `'eye'`, `'eye-off'`, `'logout'`, `'refresh'`, `'download'`, `'upload'`, `'link'`, `'bell'`, `'phone'`, `'message-square'`, `'star'`, `'heart'`, `'shopping-bag'`, `'share'`, `'lock'`, `'map-pin'`, `'copy'`, `'external-link'`, `'clock'`, `'camera'`, `'image'`.
- **Styling**: Icons inherit their primary color from `currentColor` (set via CSS `color`). For complex icons with secondary layers (e.g. `calendar`), define the `--icon-secondary` CSS variable (e.g., `--icon-secondary: var(--primary-900);`).
- **Testing Note**: `KIcon` resolves SVG components at runtime via Vite's `import.meta.glob`. In headless Vitest test environments, `import.meta.glob` is Vite-specific and resolves empty without a running dev server; unit tests (`KIcon.logic.spec.ts`) therefore validate pure sizing, dimension formatting, and default properties. Full SVG rendering is verified in browser E2E tests.

#### `KAlert`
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

#### `KToast`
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

#### Global Notification Queue (`useToast()`)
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


#### `KBulkActions`
- **Purpose**: Container for performing operations on multiple selected rows.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bulkActions` | `IKDatatableAction[]` | **Required** | Defined actions |
| `selectedRows` | `any[]` | **Required** | Current selection array |
| `selectAll` | `boolean` | `false` | Global selection state |

- **Feature — Interchangeable Row & Bulk Actions**:
  `IKDatatableAction` definitions are interchangeable between row-level actions and bulk actions. If a developer uses the same action definition with a row-level `visible(row)` predicate, `KBulkActions` evaluates the predicate across selected rows. If at least one selected row satisfies the predicate, the bulk action button becomes active; when clicked, the action callback is executed exclusively with the subset of selected rows that are eligible for that action.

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

### 2.7. eCommerce Block Components (@katlux/block-ecommerce)

#### `KProductList`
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

### 2.8. Chart Block Components (@katlux/block-charts)

Pre-built, responsive SVG charting components supporting animation, zoom, pan, tooltips, legends, and direct data provider integration.

> [!IMPORTANT]
> **DataProviders with Charts (Single-Page Architecture & Full Data Access)**:
> Server-side DataProviders (`CFlatServerDataProvider`, `CAPIFlatServerDataProvider`) intentionally draw **one page at a time** (`pageData`). This deliberate architecture supports future developments such as chart-level pagination, deep interactive zooming in/out, and virtual windowing over massive time-series/scatter datasets.
> - **Full Dataset Plotting**: To render the entire unpaginated dataset in a chart, developers should:
>   1. Configure `pageSize: -1` on the DataProvider (e.g. `new CAPIFlatClientDataProvider({ pageSize: -1 })`), OR
>   2. Use client-side DataProviders (`CFlatClientDataProvider`) loaded with complete rows.
> - **Paginated / Windowed Plotting**: For paginated or segmented charts, adjust `pageSize` to the desired window size (e.g. `pageSize: 50` or `pageSize: 100`).

#### `KLineChart`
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

#### `KAreaChart`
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

#### `KBarChart`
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

#### `KPieChart`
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

#### `KScatterChart`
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

#### `KHeatMap`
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

### 2.9. Directives Reference

#### `v-click-outside`
- **Purpose**: Detects click events outside the host element. Supports standalone function callbacks as well as options objects with `extraInside` exceptions (selectors, elements, or predicate functions).
- **Usage (Pug)**:
```pug
// Simple callback
div(v-click-outside="closeDropdown")
  p Dropdown Content

// With extra inside exclusion (e.g., trigger button)
div(v-click-outside="{ handler: closeDropdown, extraInside: '#open-btn' }")
```

#### Form Validation Directives & Semantic Classes
- Form components automatically apply semantic class names matching validation state:
  - `is-success`: Border and focus rings use `var(--success-500)`.
  - `is-warning`: Border and focus rings use `var(--warning-500)`.
  - `is-error`: Border and focus rings use `var(--danger-500)`.
- Use universal validation props (`:validation="state"` and `:validationText="msg"`) across all input components.

---

## 3. Data Management Architecture (@katlux/providers)

### 3.1. Core Types & Key Interfaces

| Interface / Enum | Purpose | Key Properties / Values |
| --- | --- | --- |
| `EDataFilterOperator` | Available filter operators | `Equal` (`==`), `NotEqual` (`!=`), `GreaterThan` (`>`), `LessThan` (`<`), `GreaterThanOrEqual` (`>=`), `LessThanOrEqual` (`<=`), `In`, `NotIn`, `And`, `Or`, `Nand`, `Nor` |
| `IDataFilter` | Structured filter query | `{ operator: EDataFilterOperator, field: string \| IDataFilter[], active: boolean }` |
| `IDataSort` | Sorting configuration | `{ field: string, direction: 'asc' \| 'desc' }` |
| `IDataResult` | Standardized API response | `{ rowCount: number, rows: any[] }` |
| `ECacheStrategy` | Caching persistence tiers | `Memory`, `ServerSession`, `BrowserSession`, `LocalStorage`, `IndexedDB`, `Cookie`, `Application` |
| `IDataProviderOptions` | Constructor configuration | See table in §3.2 |
| `IKDatatableAction` | Row/Bulk action config | `{ label: string, action: Function, icon?: string, iconOnly?: boolean, type?: string, visible?: Function }` |
| `ITreeNode` | Tree node wrapper | `{ data: any, id: any, parentId: any, depth: number, hasChildren: boolean, isExpanded: boolean }` |
| `ICompositeItem`| Composite input pair | `{ selection: any, value: any }` (e.g. `{ selection: 'en', value: 'Hello' }`) |

#### Standard Data Structure (`IDataResult`)
All Katlux DataProviders (and components consuming them, such as `KDatatable`, `KLineChart`, `KBarChart`, `KPieChart`, `KCombobox`, etc.) use `IDataResult` as the standard payload format:
```typescript
interface IDataResult<T = any> {
    rowCount: number // Total record count (for pagination math)
    rows: T[]       // Array of row item objects
}
```

- **`CFlatClientDataProvider.setData(data: TDataRow[])`**: Accepts an array of row objects (`TDataRow[]`) to populate local client-side data.
- **Provider-Agnostic Integration**: Katlux components (Datatables, Charts, Pickers) do NOT depend on a specific DataProvider class. They accept any DataProvider instance (`CAPIFlatServerDataProvider`, `CFlatClientDataProvider`, `CAPIFlatClientDataProvider`, `RequestProvider`, etc.) or plain reactive arrays. Internal composables (`useChartData`, `useFilterLogic`) automatically extract rows from `.pageData` or `.allData` refs.

---

### 3.2. Base Class: `ADataProvider`

`ADataProvider` is the core foundation for all data providers.

> [!IMPORTANT]
> **Framework-Agnostic Core**: `@katlux/providers` is a **100% standalone TypeScript library** with zero runtime dependencies on Vue or any framework. It can run in Node.js, CLI utilities, Vanilla JS, React, Svelte, or Vue 3 / Nuxt 3.
>
> - **Observer Pattern**: Use `provider.subscribe((state) => { ... })` to listen to updates.
> - **Auto-Bound Methods**: All provider methods (`setFilter`, `setCurrentPage`, `refresh`, etc.) are auto-bound in the constructor, making them safe to destructure directly.
> - **Pure Native State**: Provider properties are pure native TypeScript values (`pageData: T[]`, `rowCount: number`, `loading: boolean`, `currentPage: number`, etc.) with zero runtime overhead or call stack bottlenecks. Ingestion of 1,000,000 items is sub-50ms.
> - **Vue 3 Reactivity**: In Vue 3 and Nuxt 3, use the `useDataProvider` composable from `@katlux/toolkit` for idiomatic Vue reactivity, computed filtering/sorting, and automatic SSR lifecycle cleanup without memory leaks.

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
| `filterDebounce` | `number` | `300` | Debounce time in ms for `setFilter` |
| `sortDebounce` | `number` | `200` | Debounce time in ms for `setSortList` |
| `context` | `any` | `undefined` | Framework-agnostic SSR context (React SSR state, Next.js context, or Nuxt app instance) |
| `nuxtApp` | `any` | `undefined` | *(Deprecated, use `context`)* Nuxt app instance for backward compatibility |
| `refreshOnMutation` | `boolean` | `true` | Reload data after `create`/`update`/`delete` |

#### State Properties (Pure native TypeScript properties)
- **`pageData`**: `T[]` - Current visible slice of data.
- **`rowCount`**: `number` - Total results (filtered count or server total).
- **`loading`**: `boolean` - Active data operation status.
- **`error`**: `any` - Last error encountered during fetch.
- **`currentPage`**: `number` - Active page index (1-based).
- **`pageSize`**: `number` - Items per page.
- **`filter`**: `IDataFilter | null` - Active filter configuration.
- **`sortList`**: `IDataSort[]` - Active multi-column sort array.
- **`selectedRows`**: `T[]` - Array of currently selected items.
- **`selectAll`**: `boolean` - Global selection toggle state.
- **`urlPageParam`**: `string` - URL query key for pagination (e.g., `'p'`).
- **`SSR`**: `boolean` - Server-side rendering flag.

#### Methods
- **`setFilter(filter: IDataFilter | null, immediate: boolean = false)`**: Updates filter and resets to page 1. Set `immediate: true` to bypass the 300ms debounce.
- **`setSortList(sort: IDataSort[], immediate: boolean = false)`**: Updates sorting and resets to page 1.
- **`setCurrentPage(page: number)`**: Direct page navigation.
- **`setPageSize(size: number)`**: Updates items per page; resets to page 1.
- **`loadPageData(options?)`**: (Abstract) Core logic for data retrieval. Supports `{ disableCache: true }` to force a fresh fetch.
- **`refresh(hardRefresh?: boolean)`**: Re-runs the last request and reloads data. Cache will only be overridden if `hardRefresh` is true.
- **`subscribe(listener: (state) => void): () => void`**: Subscribes a listener to provider state updates. Returns an unsubscribe function.
- **`notify()`**: Dispatches current state to all active subscribers.
- **`getState(): IDataProviderState<T>`**: Returns an immutable snapshot object of current state (`currentPage`, `pageSize`, `filter`, `sortList`, `selectedRows`, `selectAll`).
- **`setState(partial: Partial<IDataProviderState<T>>, options?: IDataProviderSetStateOptions): void`**: Atomically updates provider state. Supports `{ silent: true }` to avoid auto-triggering data loads.
- **`onStateChange(listener: TDataProviderStateChangeListener<T>): () => void`**: Subscribes specifically to state change events, providing an array of changed keys. Returns unsubscribe function.
- **`serializeState(): string`**: Serializes active pagination, filters, and sorts to a URL query string (e.g. `page=2&pageSize=25`).
- **`deserializeState(serialized: string, options?: IDataProviderSetStateOptions): void`**: Restores provider state from a URL query string.

---

### 3.2.1. Vue 3 Integration: `useDataProvider` Composable & Pinia Store Sync

For idiomatic Vue 3 / Nuxt 3 applications, `@katlux/toolkit` provides the `useDataProvider` bridge composable with built-in bidirectional store syncing:

```typescript
import { CFlatClientDataProvider } from '@katlux/providers'
import { useDataProvider } from '#toolkit/composables/useDataProvider'
import { useCatalogStore } from '~/stores/catalog'
import { storeToRefs } from 'pinia'

const provider = new CFlatClientDataProvider({ pageSize: 10 })
provider.setData(users)

// Optional: Pass external Pinia store refs for bidirectional synchronization
const store = useCatalogStore()
const { currentPage, pageSize, filter, sortList, selectedRows, selectAll } = storeToRefs(store)

// Idiomatic Vue 3 refs with automatic scope disposal (no SSR leaks) and recursion-safe two-way syncing:
const {
    pageData,        // ShallowRef<T[]> (current page data)
    virtualRows,     // ShallowRef<T[]> (full ordered array of visible rows for virtual scroll)
    rowCount,        // Ref<number>
    loading,         // Ref<boolean>
    error,           // Ref<any>
    currentPage,     // Ref<number> (synced with Pinia)
    pageSize,        // Ref<number> (synced with Pinia)
    filter,          // Ref<IDataFilter | null> (synced with Pinia)
    sortList,        // Ref<IDataSort[]> (synced with Pinia)
    selectedRows,    // Ref<any[]> (synced with Pinia)
    selectAll,       // Ref<boolean> (synced with Pinia)
    setCurrentPage,  // (page: number) => void
    setPageSize,     // (size: number) => void
    setFilter,       // (filter: IDataFilter | null) => void
    setSortList,     // (sortList: IDataSort[]) => void
    refresh,         // (hardRefresh?: boolean) => Promise<void>
    loadPageData,    // (options?: { disableCache?: boolean }) => void
    getState,        // () => IDataProviderState<T>
    setState,        // (partial: Partial<IDataProviderState<T>>) => void
} = useDataProvider(provider, {
    currentPage,
    pageSize,
    filter,
    sortList,
    selectedRows,
    selectAll
})
```

#### Why use `useDataProvider`?
1. **Idiomatic Vue Reactivity**: Directly works with `watch()`, `computed()`, and template auto-unwrapping.
2. **Lifecycle Safety**: Subscribes to the provider and automatically cleans up via `onScopeDispose()` when the component unmounts. This completely eliminates SSR memory leaks in Nuxt.
3. **Pinia & URL Store Bridge**: Connect any external refs directly through `options`; bidirectional updates are guarded with internal recursion locks to prevent endless loops.
4. **Component Compatibility**: Katlux components like `KDatatable`, `KCombobox`, and `KProductList` consume `useDataProvider` under the hood when given a provider instance via `:dataProvider="myProvider"`.

---

### 3.2.2. React 18+ Integration: `useSyncExternalStore`

Because `ADataProvider` implements `subscribe(listener)` and `getState()`, it integrates natively with React 18+ without any external dependencies:

```tsx
import { useSyncExternalStore, useMemo } from 'react'
import { CFlatServerDataProvider } from '@katlux/providers'

// Generic React hook for any Katlux DataProvider
export function useDataProvider(provider) {
  return useSyncExternalStore(
    (onStoreChange) => provider.subscribe(onStoreChange),
    () => provider.getState(),
    () => provider.getState() // SSR snapshot
  )
}

// In any React component
export function UserTable() {
  const provider = useMemo(() => new CFlatServerDataProvider({
    pageDataHandler: async (page, pageSize, filter, sort) => {
      const res = await fetch(`/api/users?page=${page}&pageSize=${pageSize}`)
      return await res.json()
    }
  }), [])

  const { pageData, rowCount, loading, currentPage } = useDataProvider(provider)

  return (
    <div>
      {loading && <div>Loading...</div>}
      <table>
        <tbody>
          {pageData.map(row => <tr key={row.id}><td>{row.name}</td></tr>)}
        </tbody>
      </table>
      <button onClick={() => provider.setCurrentPage(currentPage + 1)}>Next</button>
    </div>
  )
}
```

---

### 3.3. Client-Side Data Providers

#### `CFlatClientDataProvider`
Manages local arrays with client-side logic, extending `AEncryptedClientProvider`.
- **`setData(data: any[]): Promise<void> | void`**: Ingests dataset into provider. When encryption is enabled, eagerly encrypts designated `fields` before storing in `allData`. Plaintext never persists in `allData`. Pre-encrypted envelopes (`__encrypted: true`) pass through unchanged (idempotent). Zero overhead synchronous fast-path when encryption is disabled.
- **`setDataChunked(data: any[], options?: ISetDataChunkedOptions): Promise<void>`**: Ingests massive datasets in batches, yielding to the event loop between chunks to keep the browser UI responsive (`chunkSize`, `onProgress`, `yieldStrategy`).
- **`setEncryption(options)` / `clearEncryption()`**: Dynamically updates, rotates, or wipes cryptographic keys and cached ciphers at runtime.
- **`allData`**: `Ref<any[]>` - The complete source dataset (holds ciphertext for encrypted fields in JS memory).
- **`pageData`**: `Ref<any[]>` - Active visible page slice (lazily decrypted into plaintext on active page render). Only `pageSize` rows are plaintext in JS memory.
- **`rowMap`**: `readonly TRow[]` - Reference map array maintaining the active filtered & sorted row references. When a page is requested, a portion of this array is served directly in $O(1)$ without re-evaluating filters or sorts.
- **`updateMap()`**: Explicitly forces recalculation of the `rowMap` if items inside `allData` were modified in-place.
- **`setFilter(filter: IDataFilter | null, immediate: boolean = false)`**: Applies a structured filter. When `encryption.searchIndex: true`, performs exact match (`==`, `!=`) and substring search (`in`) on encrypted fields using HMAC-SHA256 blind index tokens and trigram sets via `CSearchIndex`. Resets to page 1.
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

#### `CTreeClientDataProvider`
Builds and manages reactive trees from flat arrays, extending `CFlatClientDataProvider`.
- **`setData(data: any[]): Promise<void> | void`**: Ingests hierarchical items. Encrypts sensitive fields eagerly while preserving structural keys (`idKey`, `parentKey`) in plaintext.
- **`setDataChunked(data: any[], options?)`**: Non-blocking chunked ingestion for large trees.
- **Constructor Options (`ITreeDataProviderOptions`)**:
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `idKey` | `string` | `'id'` | Unique identifier field |
| `parentKey` | `string` | `'parentId'`| Parent reference field |
| `expandedByDefault`| `boolean` | `false` | Initial node state |
| `paginateBy` | `string` | `'all'` | `'all'` (flat) or `'root'` (hierarchical) |
| `encryption` | `IProviderEncryptionOptions` | `undefined` | AES-GCM or custom cipher encryption configuration |
- **`setFilter(filter: IDataFilter | null)`**: Applies a structured filter across tree nodes client-side. When `searchIndex: true`, matches on encrypted fields using blind index search and automatically expands parent ancestors of matching child nodes. Resets to page 1.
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

#### `CFlatServerDataProvider`
Handler-based server-side flat data provider that delegates pagination, filtering, and sorting to a custom async handler function.
- **Purpose**: Use when API requests require custom logic, GraphQL queries, non-standard endpoints, or multi-source data aggregation where standard REST URL conventions don't apply.
- **Constructor Options (`IDataProviderOptions`)**:
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `pageSize` | `number` | `10` | Default items per page |
| `currentPage` | `number` | `1` | Initial page number (1-based) |
| `filter` | `IDataFilter \| null` | `null` | Initial filter structure |
| `sortList` | `IDataSort[]` | `[]` | Initial sorting rules |
| `SSR` | `boolean` | `false` | Enable Nuxt SSR hydration via `getAsyncData` |
| `urlPageParam` | `string` | `''` | Optional URL query parameter for page syncing |
| `deduplicate` | `boolean` | `true` | Prevent duplicate concurrent fetches |

- **Reactive Properties**:
| Property | Type | Description |
| --- | --- | --- |
| `pageData` | `Ref<any[]>` | Current page slice of records |
| `rowCount` | `Ref<number>` | Total matching record count returned by the handler |
| `loading` | `Ref<boolean>` | Reactive fetching indicator |
| `currentPage` | `Ref<number>` | Current page index (triggers reload when modified) |
| `pageSize` | `Ref<number>` | Page size (triggers reload when modified) |
| `contextKey` | `Ref<string>` | Stable key used for Nuxt SSR hydration caching |

- **Methods**:
| Method | Parameters | Description |
| --- | --- | --- |
| `setContextKey(key)` | `string` | Sets a stable unique key for Nuxt SSR hydration |
| `setPageDataHandler(handler)` | `TPageDataHandler` | Sets the async fetching function and triggers initial load |
| `loadPageData(opts?)` | `{ disableCache?: boolean }` | Triggers the registered handler |
| `refresh(hardRefresh?)` | `boolean` | Re-runs the handler; overrides cache if `hardRefresh = true` |
| `setFilter(filter)` | `IDataFilter \| null` | Updates active filter criteria and resets to page 1 |
| `setSortList(sorts)` | `IDataSort[]` | Updates sort order and resets to page 1 |

- **Example Usage**:
  ```ts
  import { CFlatServerDataProvider } from '@katlux/providers'

  const userProvider = new CFlatServerDataProvider({
    pageSize: 15,
    currentPage: 1,
    SSR: true
  })

  // Set unique context key for SSR hydration
  userProvider.setContextKey('admin-user-list')

  // Register custom async fetcher
  await userProvider.setPageDataHandler(async (currentPage, pageSize, filter, sortList) => {
    const data = await $fetch('/api/users', {
      params: { page: currentPage, limit: pageSize, filter, sort: sortList }
    })
    return {
      rows: data.items,
      rowCount: data.total
    }
  })
  ```

#### `CTreeServerDataProvider`
Hierarchical equivalent of `CFlatServerDataProvider`.
- **Purpose**: Tree-based server-side data provider delegating hierarchical data retrieval to a custom async handler function.
- **Tree Persistence**: Automatically syncs `expandedNodes` with the server via the handler.
- **Handler Signature**: `(page, size, filter, sort, treeParams) => Promise<IDataResult>`

#### Provider Testing & `nuxtAppCompat` Isolation
In unit test environments (Vitest), `@katlux/providers/nuxtAppCompat` is aliased to `nuxtAppCompat.server.ts` (stub implementation). This allows unit tests to run fast, deterministic provider assertions without needing a running Nuxt Nitro engine. SSR payload hydration transfers and full browser lifecycle are verified via integration and Playwright E2E test suites.

---

### 3.5. Infrastructure Providers

#### `RequestProvider`
The core engine for all HTTP communication, supporting deduplication, tag-based registry auto-refreshes, offline mutation queuing, and caching.
- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `registerRequest<T>(url, opts)` | `string, IRequestOptions` | Executes a request with deduplication, offline enqueuing (for mutations with `queue: true`), or tag-based registry notifications |
| `setCacheProvider(provider)` | `ACacheProvider \| ECacheStrategy` | Configures global caching strategy |
| `setCacheLifetime(ms)` | `number` | Sets default global expiration (milliseconds) |
| `setDeduplicate(bool)` | `boolean` | Toggle request deduplication |
| `onDataReceived(cb)` | `(data: any, generation?: number) => void` | Registers a callback triggered when data is successfully received (passes request generation if available) |
| `refresh(hardRefresh)` | `boolean` | Re-runs the last request. Cache will only be overridden if `hardRefresh` parameter is true. |

- **Constructor**: `new RequestProvider(provider?, lifetime?, deduplicate?, tags?)`
  - `provider`: `ACacheProvider | ECacheStrategy` — optional default cache backend
  - `lifetime`: `number` — optional default cache lifetime in ms
  - `deduplicate`: `boolean` — optional deduplication toggle (default `true`)
  - `tags`: `string[]` — optional tag array for subscription to `RequestProviderRegistry`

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
| `tags` | `string[]` | Associated tags for invalidation / auto-refresh upon mutation |
| `queue` | `boolean` | When true (for non-GET requests), enqueues the mutation into `RequestQueue` instead of dispatching immediately |
| `label` | `string` | Human-readable description for queued mutation display in UI |
| `nuxtApp` | `any` | Nuxt app instance — enables SSR cookie forwarding via h3 |
| `_generation` | `number` | Internal request generation counter to discard stale responses |

#### `RequestProviderRegistry`
Framework-agnostic static registry mapping active `RequestProvider` instances to tag arrays. When mutations complete (or offline queues flush), `RequestProviderRegistry` automatically triggers `refresh(true)` on all matching registered GET providers.

- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `register(provider, tags)` | `RequestProvider, string[]` | Subscribes a provider instance to the specified tags |
| `unregister(provider)` | `RequestProvider` | Removes a provider instance from the registry |
| `notifyMutation(tags)` | `string[]` | Refreshes all GET providers registered under any of the specified tags (deduplicated) |
| `refreshByTag(tag)` | `string` | Refreshes all GET providers registered under the given tag |
| `getEntries()` | None | Returns all active `{ provider, tags }` registry entries |
| `clear()` | None | Clears all registered providers |

#### `RequestQueue` (Offline PWA Queue)
Static persistent queue manager for queuing mutations offline and flushing them when connectivity is restored.

- **Storage Options (`EQueueStorage`)**: `IndexedDB` (default, stored under `KatluxDB`), `LocalStorage`, `Memory`. Automatically falls back if a backend is unavailable.
- **Native State**:
  - `RequestQueue.queue`: `IQueuedOperation[]` — Pure native array of pending queued mutations.
  - `RequestQueue.deadLetterQueue`: `IDeadLetterItem[]` — Pure native array of permanently failed operations (4xx/5xx errors).
  - `RequestQueue.isFlushing`: `boolean` — Boolean flag indicating active flush state.
  - `RequestQueue.subscribe(listener: () => void): () => void` — Observer subscription hook.
- **Vue 3 Integration (`useRequestQueue` composable from `@katlux/toolkit`)**:
  ```typescript
  import { useRequestQueue } from '#toolkit/composables/useRequestQueue'

  const {
    queue,           // Ref<IQueuedOperation[]>
    deadLetterQueue, // Ref<IDeadLetterItem[]>
    isFlushing,      // Ref<boolean>
    enqueue,
    flushAll,
    flushOne,
    retryOne,
    discard,
    init,
    setStorageBackend
  } = useRequestQueue()
  ```
- **Flushing Behavior**:
  - Processed in **FIFO order** (first in, first out).
  - **Stop-on-first-error**: Execution halts immediately if an item fails to preserve queue dependency integrity.
  - **Dead-letter handling**: Server errors (4xx/5xx) move the failed operation to `deadLetterQueue` with `failedAt`, `lastError`, and `httpStatus`.
  - **Network errors**: If fetch fails due to connectivity (no HTTP response), the item remains in `queue` for subsequent retry.
  - **Partial refresh**: Successfully processed item tags trigger `RequestProviderRegistry.notifyMutation()` immediately.
- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `init()` | None | Initializes queue storage backend and loads persisted state |
| `setStorageBackend(type)` | `EQueueStorage` | Sets storage backend (`IndexedDB`, `LocalStorage`, `Memory`) |
| `enqueue(item)` | `IQueuedOperationInput` | Adds a mutation item to the queue |
| `flushAll(options?)` | `{ tag?: string }` | Flushes queued operations in FIFO order |
| `flushOne(id)` | `string` | Dispatches a specific queued item by ID |
| `retryOne(id)` | `string` | Moves a dead-letter item back to the FRONT of the pending queue |
| `discard(id)` | `string` | Permanently removes an item from `queue` or `deadLetterQueue` |
| `reorder(ids)` | `string[]` | Reorders pending operations by ID array |
| `setMaxPayloadSize(bytes)` | `number` | Sets maximum allowed mutation payload size (default: 5MB) |
| `setMaxQueueSize(limit)` | `number` | Sets maximum pending queue capacity with FIFO eviction (default: 500) |
| `setMaxDeadLetterSize(limit)` | `number` | Sets maximum dead letter queue capacity with FIFO eviction (default: 200) |
| `onDeadLetter(cb)` | `(item, err) => void` | Event listener fired when an item enters dead-letter |
| `onFlushComplete(cb)` | `(succeededTags) => void` | Event listener fired when a flush finishes with successes |
| `onNetworkError(cb)` | `(err) => void` | Event listener fired when a flush halts due to offline network error |

#### `KatluxIndexedDB`
Centralized IndexedDB singleton (`DB_NAME = 'KatluxDB'`, `DB_VERSION = 3`) that manages shared object stores (`cache`, `queue`, `dead_letter`). Prevents IndexedDB database versioning conflicts across Katlux modules.

- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `open()` | None | Opens or retrieves the shared IDBDatabase connection |
| `getStore(name, mode)`| `'cache'\|'queue'\|'dead_letter', 'readonly'\|'readwrite'` | Returns an IDBObjectStore for reading or writing |
| `clearStore(name)` | `'cache'\|'queue'\|'dead_letter'` | Clears all records in the specified object store |
| `close()` | None | Closes the open database connection |

#### `EncryptionProvider` (`CWebCryptoEncryptionProvider`, `CWebCryptoAESCBCProvider`, `CRSAEncryptionProvider`, `CECDHEncryptionProvider`, `CNodeCryptoEncryptionProvider`, `CKeyManager`, `AEncryptionProvider`)
Zero-dependency, native cryptographic toolkit for end-to-end client-side, in-flight, and server-side encryption/decryption using native Web Crypto API (`crypto.subtle`) and `node:crypto`. Zero WASM, zero npm dependencies.

> [!IMPORTANT]
> **E2EE Architecture & Threat Model Boundary**:
> - **Primary Objective**: Provide robust **End-to-End Encryption (E2EE)** to prevent catastrophic server-side data leaks (database dumps, cloud infrastructure compromises, rogue backend admin access). In multi-tenant, multi-user SaaS architectures, all GDPR-protected and sensitive data is stored and relayed exclusively as ciphertext envelopes (`__encrypted: true`).
> - **Multi-User Role-Based Key Sharing**: Users with appropriate roles (defined in database permissions) can encrypt and decrypt shared tenant data. Roles may contain symmetric keys or wrapped/encrypted keys. Keys may exist in memory or be wrapped for secure transport across the network to client sessions.
> - **Asymmetric Sender Authenticity Boundary**: Hybrid asymmetric ciphers (`CRSAEncryptionProvider`, `CECDHEncryptionProvider`) provide **recipient confidentiality** (only the holder of the recipient private key can decrypt), but do **not** provide sender authenticity on their own—anyone possessing the recipient public key can encrypt envelopes. In multi-user multi-tenant architectures where write authenticity must be strictly enforced, pair asymmetric encryption with digital signatures (ECDSA/Ed25519) or symmetric tenant role keys (AES-GCM).
> - **Explicit Non-Goals (Client Endpoint Security)**: The encryption system does **not** protect against client-side compromise (OS-level trojans, hardware keyloggers, screen grabbers, or malicious browser extensions). Once data is legitimately decrypted in client DOM/memory for the authorized user to view, local endpoint security is the user's/device owner's responsibility.

> **Showcase Pages**:
> - **Overview & SSR**: `/providers/request/encryption`
> - **Symmetric**: `/providers/classes/CWebCryptoEncryptionProvider` (AES-GCM) · `/providers/classes/CWebCryptoAESCBCProvider` (AES-CBC) · `/providers/classes/CNodeCryptoEncryptionProvider` (Node Sync)
> - **Asymmetric / Hybrid**: `/providers/classes/CRSAEncryptionProvider` (RSA-OAEP) · `/providers/classes/CECDHEncryptionProvider` (ECDH)
> - **Key Management**: `/providers/classes/CKeyManager`
> - **Base & Contracts**: `/providers/classes/AEncryptionProvider` · `/providers/interfaces/IEncryptionProvider` · `/providers/interfaces/IProviderEncryptionOptions` · `/providers/interfaces/IKeyPair` · `/providers/interfaces/IKDFOptions` · `/providers/interfaces/IHKDFFromSecretOptions`

- **Available Providers**:
  - `CWebCryptoEncryptionProvider`: AES-GCM-256 with optional PBKDF2/HKDF key derivation. Built-in AEAD, 100% backward-compatible.
  - `CWebCryptoAESCBCProvider`: Authenticated AES-CBC-256 + HMAC-SHA-256 (Encrypt-then-MAC) for legacy system compatibility.
  - `CRSAEncryptionProvider`: Asymmetric RSA-OAEP-4096 + AES-GCM-256 hybrid cipher for arbitrary-sized single-recipient payloads.
  - `CECDHEncryptionProvider`: Forward-secure Elliptic Curve Diffie-Hellman (P-256/384/521) + HKDF + AES-GCM. Ephemeral key per encryption. Ideal for multi-user role sharing (e.g. Kazan Ledger Account Symmetric Key wrapping).
  - `CNodeCryptoEncryptionProvider`: Server-side synchronous AES-GCM via `node:crypto` (`encryptSync`/`decryptSync`). 100% binary-interoperable with `CWebCryptoEncryptionProvider`.
- **Provider Methods (`IEncryptionProvider` / `AEncryptionProvider`)**:
  - `encrypt(data: any, options?: IEncryptionContext): Promise<IEncryptedPayload | any>`: Encrypts data into an envelope or field-encrypted record (strictly idempotent; already-encrypted fields/envelopes are never double-encrypted). Attaches `kid` when specified.
  - `decrypt(payload: any, options?: IEncryptionContext): Promise<any>`: Decrypts envelope back into original data, immediately zeroing plaintext byte buffers in memory. Automatically leverages record-level DEK caching across multi-field records for up to 90% latency reduction.
  - `warmupKey(options?: IEncryptionContext): Promise<void>`: Pre-derives and caches CryptoKey / Buffer in memory. Supported on `CWebCrypto`, `CWebCryptoAESCBC`, and `CNodeCrypto`.
  - `isEncrypted(payload: any): boolean`: Polymorphic check if given object is an encrypted envelope. Also available as static `AEncryptionProvider.isEncrypted(payload)`.
  - `clearKeys() / dispose()`: Wipes in-memory key caches, zeroes mutable Buffer bytes, and clears sensitive asymmetric keys upon logout/session end.
  - `resolveRawKey(keyProvider?: TKeyProvider)`: (Protected on `AEncryptionProvider`) Resolves key or async keyProvider callback. Supports `string`, `Uint8Array`, `ArrayBuffer`, and `CryptoKey` without byte corruption.
  - **PEM Import/Export (`CKeyManager` / `CRSA` / `CECDH`)**:
    - `importPublicKeyFromPEM(pem, ...)`: Imports SPKI PEM string to `CryptoKey`.
    - `importPrivateKeyFromPEM(pem, ...)`: Imports PKCS#8 PEM string to `CryptoKey`.
    - `exportPublicKeyToPEM(key)`: Exports `CryptoKey` to standard SPKI PEM string.
    - `exportPrivateKeyToPEM(key)`: Exports `CryptoKey` to standard PKCS#8 PEM string.

- **Envelope Contract (`IEncryptedPayload`)**:
```ts
interface IEncryptedPayload {
  __encrypted: true
  ciphertext: string      // Base64 ciphertext (always present)
  alg: string             // 'AES-GCM' | 'AES-CBC-256+HMAC-SHA-256' | 'RSA-OAEP-4096+AES-GCM-256' | 'ECDH-P-256+AES-GCM-256'
  kid?: string            // Key identifier / version for key rotation tracking
  iv?: string             // Base64 IV
  salt?: string           // Base64 KDF salt
  kdf?: string            // 'PBKDF2' | 'HKDF'
  iter?: number           // PBKDF2 iteration count (default: 310,000, clamped [1,000, 600,000])
  tag?: string            // Explicit HMAC tag (AES-CBC)
  wrappedKey?: string     // Base64 RSA-wrapped AES key (RSA hybrid)
  sharedKey?: boolean     // Shared DEK marker for field-level encryption
  epk?: JsonWebKey        // Ephemeral public key (ECDH)
}
```

- **`IProviderEncryptionOptions`** (see `/providers/interfaces/IProviderEncryptionOptions`):
```ts
interface IProviderEncryptionOptions {
  enabled?: boolean           // Master toggle (default: false)
  key?: TKeyProvider          // string | Uint8Array | ArrayBuffer | CryptoKey | (() => Promise<...>)
  kid?: string                // Key identifier / version (e.g. 'v1', 'tenant-a-key-2026')
  decryptOnSSR?: boolean      // default: false. Prevents SSR decryption unless explicitly enabled with server secrets
  fields?: string[]           // Field-level encryption: only encrypt listed fields
  searchIndex?: boolean       // Enables HMAC-SHA256 blind index and trigram search index on encrypted fields
  hmacKey?: TKeyProvider      // Optional dedicated HMAC key for search indexing (defaults to encryption key)
  algorithm?: 'AES-GCM' | string  // default: 'AES-GCM'
  customProvider?: IEncryptionProvider  // Custom cipher adapter (e.g. CRSA, CECDH, AES-CBC)
  kdf?: 'none' | 'pbkdf2' | 'hkdf'  // Key derivation strategy:
                              // - 'pbkdf2': Recommended for human passphrases/passwords (OWASP recommended rounds)
                              // - 'hkdf': For high-entropy IKM / subkey derivation (warns if used with string passwords)
                              // - 'none': When supplying pre-derived 256-bit raw keys, Buffers, or CryptoKeys
  kdfIterations?: number      // PBKDF2 rounds (default: 310,000 per OWASP, clamped [1,000, 600,000])
  kdfHash?: 'SHA-256' | 'SHA-512' // KDF hash algorithm
  kdfSalt?: string | Uint8Array | ArrayBuffer // Optional static salt (random salt in envelope if omitted)
  publicKey?: CryptoKey       // Optional public key for asymmetric encryption
  privateKey?: CryptoKey      // Optional private key for asymmetric decryption
  recipientPublicKey?: CryptoKey // Recipient public key for hybrid encryption
  recipientPrivateKey?: CryptoKey // Recipient private key for hybrid decryption
  curve?: 'P-256' | 'P-384' | 'P-521' // Curve for ECDH providers
  info?: string               // Optional context/info string for HKDF
}
```

- **Factory & Provider Creation**:
  - `createEncryptionProvider(options: IProviderEncryptionOptions): IEncryptionProvider`: Unified factory that instantiates and configures the appropriate cipher provider based on `options.algorithm` (`'AES-GCM'`, `'AES-CBC'`, `'RSA-OAEP'`, `'ECDH'`) or returns `options.customProvider`. Supports `IKeyPair` or individual keys, HKDF info, curve configuration, and KDF options.

- **Usage in DataProvider (Client & Server)**:
Supported uniformly across **all** client and server data providers:
- **Local (Non-API)**: `CFlatClientDataProvider`, `CTreeClientDataProvider` (via `AEncryptedClientProvider`)
- **API Client-Side**: `CAPIFlatClientDataProvider`, `CAPITreeClientDataProvider`
- **Server-Side**: `CAPIFlatServerDataProvider`, `CAPITreeServerDataProvider`

#### Local DataProvider Encryption Architecture
- **Eager Encryption**: `setData(rows)` encrypts designated `fields` immediately before storing in `allData`. Plaintext never persists in `allData`.
- **Non-blocking Ingestion**: `setDataChunked(rows, { chunkSize: 250, yieldStrategy: 'idle' })` yields between chunks to prevent main-thread freezing on large datasets.
- **Idempotent Ingestion**: Pre-encrypted envelopes (`__encrypted: true`, e.g. from IndexedDB or Web Workers) pass through untouched without double-encryption.
- **Lazy Page-Level Decryption**: `loadPageData()` slices `allData` and decrypts only the active page (`pageSize` rows) into `pageData`. Only visible rows are plaintext in memory.
- **Blind Index Search (`CSearchIndex`)**: When `searchIndex: true`, exact match (`==`, `!=`) and substring search (`in`) operate directly on encrypted fields via deterministic HMAC-SHA256 blind tokens and trigram sets without full dataset decryption.
- **Zero-Cost Path**: When `enabled` is false, `setData` runs 100% synchronously with zero microtask overhead.

```ts
import { CFlatClientDataProvider } from '@katlux/providers'

const customerProvider = new CFlatClientDataProvider({
  pageSize: 20,
  encryption: {
    enabled: true,
    key: 'secret-key-32-chars-long-12345!',
    kid: 'tenant-key-v1',
    fields: ['ssn', 'salary', 'creditCard'],
    searchIndex: true // Enables search/filter on encrypted fields via CSearchIndex
  }
})

// Eagerly encrypts sensitive fields; leaves id, role, department in plaintext
await customerProvider.setData(rawEmployees)

// Large dataset ingestion with progress reporting:
await customerProvider.setDataChunked(largeEmployees, {
  chunkSize: 500,
  onProgress: (p) => console.log(`Encryption progress: ${(p * 100).toFixed(0)}%`)
})

// Dynamically rotate key:
customerProvider.setEncryption({ enabled: true, key: newKey, kid: 'tenant-key-v2', fields: ['ssn', 'salary'] })

// Upon user logout / session termination:
customerProvider.clearEncryption() // Clears keys, zeroes memory, and disables encryption
```

- **Usage with RequestProvider**:
```ts
const rp = new RequestProvider()
rp.setEncryption({ enabled: true, key: 'my-secret-32-char-key!!!', kid: 'tenant-key-2026' })
// Outbound POST/PUT/PATCH bodies encrypted; encrypted responses auto-decrypted

// Upon user logout:
rp.clearEncryption() // Safely clears cached cipher instance, scoped WeakMap instances, and zeroes keys
```

#### `CacheProvider` (Interface: `ACacheProvider`)
Standard interface for persistence strategies. **Note**: `ACacheProvider` is an abstract class and cannot be instantiated with `new`.

- **`CacheProviderFactory`**: The primary way to obtain a cache provider instance. Unused cache drivers are dynamically loaded and tree-shaken from initial application bundles.
  - `CacheProviderFactory.getProvider(strategy: ECacheStrategy | string): Promise<ACacheProvider | null>`: Asynchronously loads and returns the singleton instance for the specified strategy.
  - `CacheProviderFactory.getProviderSync(strategy: ECacheStrategy | string): ACacheProvider | undefined`: Synchronously returns the singleton instance if already loaded.
  - `CacheProviderFactory.registerDriver(strategy: string, loaderOrClass)`: Registers a custom cache strategy driver or pre-loaded class.
  - `CacheProviderFactory.clearInstances()`: Clears the singleton cache.
- **Direct Access**: Individual providers (e.g., `CMemoryCache`, `CLocalStorageCache`) can also be accessed via their static `getInstance()` method.

> [!NOTE]
> All `CacheProvider` methods are asynchronous and return a **Promise**. This is required to support non-blocking storage engines like **IndexedDB**.

- **Supported Strategies & Execution Scopes**:
  - **Server-Side Caches (Stateful Node.js Runtimes)**:
    - `Application`: Global server-level cache (`CApplicationCache`). Shared across all visitors on the Node.js server (e.g. homepage featured product lists). Never hydrated to the client. Note: In-memory server caches are not supported on stateless/serverless runtimes (e.g. Cloudflare Workers).
    - `ServerSession`: Per-session server-side in-memory cache (`CServerSessionCache`). Emulates traditional server sessions (PHP-style) keyed by session ID. Confined strictly to the server — all methods are server-only with zero client execution paths. Never hydrated to the client. Uses lazy TTL eviction on `get()` and bounded LRU eviction (`MAX_SERVER_SESSIONS = 5000`) on `set()` — no background timers. Note: Not supported on stateless/serverless runtimes.
  - **Client-Side Caches (Browser Execution)**:
    - `BrowserSession`: Tab-lifetime browser cache (`CBrowserSessionCache`). Backed by `window.sessionStorage` with prefix `'bscache:'`. On the server during SSR, `set()` writes only to the SSR context payload; on first client-side `get()` miss, the entry is promoted from the payload into `sessionStorage` (hydration). All other server-side methods are no-ops.
    - `Memory`: In-memory storage (`CMemoryCache`). Kept in client memory; cleared on page reload. On the server, strictly scoped to the per-request SSR payload for client hydration.
    - `LocalStorage`: Browser `localStorage` (`CLocalStorageCache`). Persistent across browser restarts and tabs.
    - `IndexedDB`: Large-scale browser storage (`CIndexedDBCache`, managed via `KatluxIndexedDB`).
    - `Cookie`: Browser cookies with optional server-side read/write via `h3` (`CCookieCache`).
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

#### Registering a Custom Cache Strategy

To create a custom caching backend (e.g. Redis, WebWorker, LRU cache, or multi-tab BroadcastChannel), follow these three steps:

**Step 1 — Subclass `ACacheProvider`**:
Implement all abstract methods and provide a static `getInstance()` method.

```typescript
import { ACacheProvider, type ICacheEntry } from '@katlux/providers'

export class CMyCustomCache extends ACacheProvider {
	private static instance: CMyCustomCache | null = null
	private storage = new Map<string, ICacheEntry<any>>()

	public static getInstance(): CMyCustomCache {
		if (!this.instance) {
			this.instance = new CMyCustomCache()
		}
		return this.instance
	}

	async getKeyList(nuxtApp?: any): Promise<string[]> {
		return Array.from(this.storage.keys())
	}

	async get<T>(key: string, nuxtApp?: any): Promise<T | null> {
		const entry = this.storage.get(key)
		if (!entry) return null
		if (Date.now() > entry.timestamp + entry.lifetime) {
			this.storage.delete(key)
			return null
		}
		return entry.data as T
	}

	async set<T>(key: string, data: T, lifetime: number, nuxtApp?: any): Promise<void> {
		this.storage.set(key, { data, timestamp: Date.now(), lifetime })
	}

	async remove(key: string, nuxtApp?: any): Promise<void> {
		this.storage.delete(key)
	}

	async removeByPrefix(prefix: string, nuxtApp?: any): Promise<void> {
		for (const key of this.storage.keys()) {
			if (key.startsWith(prefix)) this.storage.delete(key)
		}
	}

	async getRemainingTime(key: string, nuxtApp?: any): Promise<number | null> {
		const entry = this.storage.get(key)
		if (!entry) return null
		const remaining = (entry.timestamp + entry.lifetime) - Date.now()
		return remaining > 0 ? remaining : null
	}

	async cleanupExpired(): Promise<void> {
		const now = Date.now()
		for (const [key, entry] of this.storage.entries()) {
			if (now > entry.timestamp + entry.lifetime) {
				this.storage.delete(key)
			}
		}
	}
}
```

**Step 2 — Register with `CacheProviderFactory`**:
You can register custom drivers at app bootstrap or inside a Nuxt plugin.

- **Option A (Recommended for code-splitting)**: Register an async dynamic loader:
  ```typescript
  // plugins/custom-cache.ts
  import { defineNuxtPlugin } from '#app'
  import { CacheProviderFactory } from '@katlux/providers'

  export default defineNuxtPlugin(() => {
  	CacheProviderFactory.registerDriver('MyCustom', async () => {
  		const { CMyCustomCache } = await import('~/services/cache/CMyCustomCache')
  		return CMyCustomCache
  	})
  })
  ```

- **Option B (Synchronous pre-loaded driver)**: Register the class directly:
  ```typescript
  import { CacheProviderFactory } from '@katlux/providers'
  import { CMyCustomCache } from '~/services/cache/CMyCustomCache'

  CacheProviderFactory.registerDriver('MyCustom', CMyCustomCache)
  ```

**Step 3 — Consume the Strategy**:
Pass the strategy name to any provider or fetch directly via `CacheProviderFactory`:

```typescript
// 1. With RequestProvider:
const request = new RequestProvider('MyCustom' as any, 60_000)
// or dynamically:
request.setCacheProvider('MyCustom' as any)

// 2. With Data Providers:
const dataProvider = new CAPIFlatServerDataProvider({
	pageSize: 20,
	cacheStrategy: 'MyCustom' as any,
	cacheLifetime: 300_000
})

// 3. Directly via CacheProviderFactory:
const cache = await CacheProviderFactory.getProvider('MyCustom')
await cache?.set('my-key', { sample: 123 }, 60_000)
```

---


### 3.7. Auto-Imported Composables

These composables are globally available in any Nuxt app that installs `@katlux/toolkit`. No import needed.

#### `useRequestProvider(provider, tags)`
Vue composable wrapper that registers a `RequestProvider` or `ADataProvider` with `RequestProviderRegistry` under the given tags. Automatically unregisters on component `onUnmounted` to prevent memory leaks in SPAs.

```typescript
// Registers provider with 'invoices' tag, automatically unregisters on unmount
const provider = useRequestProvider(myInvoiceProvider, ['invoices'])
```

#### `useUnregisterProvider(provider)`
Explicitly unregisters a provider instance from `RequestProviderRegistry`. Useful for mid-lifecycle opt-outs or `<keep-alive>` component deactivation hooks (`onDeactivated`).

```typescript
onDeactivated(() => useUnregisterProvider(provider))
onActivated(() => RequestProviderRegistry.register(provider, ['invoices']))
```

#### `useKatluxContext()`
Composable that returns the request-scoped H3 event context during SSR (`{ event }`), or `null` in client environments. Pass to server data providers (or `RequestProvider`) to ensure per-request in-flight deduplication isolation and prevent cookie / auth leaking across concurrent SSR user requests.

```typescript
// Provides SSR request isolation
const context = useKatluxContext()
const provider = new CAPIFlatServerDataProvider({ context })
```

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
Resolves which preset component implementation to render for a given component name across the active preset cascade. Used internally by all global components.
- **Fast-path**: Evaluates `'default'` preset synchronously with zero glob scanning or iterations.
- **Instance Caching**: Caches `defineAsyncComponent` instances in a module-level `Map` to preserve component identity and avoid re-wrapping across re-renders.
- **Synchronous & Asynchronous Support**: Accepts both pre-bundled Vue component objects (zero async suspense boundary overhead) and dynamic loader functions registered via `registerPresetComponents`.

#### `useKatluxI18n()`
Resilient, multi-tier internationalization composable providing the `$t` translation function for Katlux components and consumer applications.
- **Lookup Priority Order**:
  1. `nuxtApp.$t` or `nuxtApp.$i18n.t` (consumer's `@nuxtjs/i18n` or `vue-i18n` instance)
  2. Language-specific overrides: `appConfig.katluxToolkit.translations[locale][key]`
  3. Flat custom overrides: `appConfig.katluxToolkit.translations[key]`
  4. Built-in localized dictionaries (supports 23+ locales: `en`, `es`, `fr`, `de`, `pt`, `it`, `nl`, `pl`, `ru`, `uk`, `zh`, `ja`, `ko`, `hi`, `bn`, `id`, `vi`, `th`, `sv`, `da`, `fi`, `cs`, `el`, `tr`)
  5. Built-in English default dictionary fallback
  6. Raw key fallback
- **Usage**:
```typescript
const { t } = useKatluxI18n()
const greeting = t('Welcome back, {name}!', { name: 'Alex' })
```

#### `useRequestQueue()`
Vue composable interface for the offline mutation queue manager (`RequestQueue`). Enables queuing API mutations while offline and automatically flushing them when connectivity is restored.
- **Reactive State & Methods**:
```typescript
const {
  queue,           // Ref<IQueuedOperation[]> - Pending queued mutations
  deadLetterQueue, // Ref<IDeadLetterItem[]> - Permanently failed operations
  isFlushing,      // Ref<boolean> - True while active flush is in progress
  enqueue,         // (item: IQueuedOperationInput) => Promise<string>
  flushAll,        // (options?: { tag?: string }) => Promise<void>
  flushOne,        // (id: string) => Promise<void>
  retryOne,        // (id: string) => Promise<void>
  discard,         // (id: string) => Promise<void>
  setStorageBackend// (type: EQueueStorage) => void
} = useRequestQueue()
```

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

Katlux uses a unified **preset** system to allow full visual customization without forking components. Each component has a `*.global.vue` wrapper that delegates rendering to a preset-specific implementation via `usePresetComponent()`.

#### Unified Preset Architecture: Any Preset Can Be Token-Only

> [!IMPORTANT]
> **No Distinction Between "Token Presets" and "Structural Template Presets"**:
> Katlux does **not** differentiate between token presets and structural presets as separate types or categories.
> - **Any preset can be token-only**: If a preset only defines CSS variables/SCSS design tokens in `assets/css-variables.scss` (or `.css`) and contains no `components/` directory, it is a token-only preset (for example, the official `@katlux/preset-dark` package is purely token-based).
> - **Any preset can optionally override components**: If structural template overrides are needed, simply add `components/<ComponentName>/<ComponentName>.vue`.
> - All presets share the exact same architecture, directory conventions, and automatic cascading resolution.

#### Scaffolding a Custom Preset (`create-preset` CLI)

Use the official Katlux Toolkit CLI to scaffold a new preset in your project:

```bash
# Scaffolding based on another preset (e.g., 'modern'):
npx @katlux/toolkit create-preset cyber-brand --base=modern

# Scaffolding without a base preset (falls back directly to 'default'):
npx @katlux/toolkit create-preset cyber-brand
```

> [!WARNING]
> **Zero-Copy Fallback Architecture**:
> When a preset is based on another preset via `--base=<base-preset>`, **do NOT copy any files, tokens, or components from the base preset**.
> Katlux resolves presets via a cascading priority stack. Copying base files creates technical debt and prevents upstream improvements. Instead, inheritance is handled exclusively via `activePreset` configuration in `app.config.ts`.

#### How Presets Are Activated & Fallback Mechanics

##### 1. When Based on Another Preset (`--base=<base-preset>`):
Configure `app.config.ts` with a **multiple preset configuration** (an array where the child preset precedes the base):

```typescript
// app.config.ts
export default defineAppConfig({
	katluxToolkit: {
		presetList: [
			{ name: 'Default', value: 'default' },
			{ name: 'Modern', value: 'modern' },
			{ name: 'Cyber Brand', value: ['cyber-brand', 'modern'] },
		],
		// Priority cascade: cyber-brand -> modern -> default
		activePreset: ['cyber-brand', 'modern'],
	},
})
```
- **Fallback behavior**:
  1. If `cyber-brand` defines a component or token, it is used.
  2. If `cyber-brand` does not define it, it automatically falls back to `modern`.
  3. If `modern` does not define it, it automatically falls back to `default`.

##### 2. When No Base Preset is Provided:
Configure `app.config.ts` with a **single preset configuration** (a string):

```typescript
// app.config.ts
export default defineAppConfig({
	katluxToolkit: {
		presetList: [
			{ name: 'Default', value: 'default' },
			{ name: 'Cyber Brand', value: 'cyber-brand' },
		],
		// Single preset: falls back directly on 'default'
		activePreset: 'cyber-brand',
	},
})
```
- **Fallback behavior**:
  1. If `cyber-brand` defines a component or token, it is used.
  2. Any unspecified token or component automatically falls back directly to the built-in `default` preset.

#### Override Priority Stack

When `activePreset` is an **array**, presets are applied as a **priority stack** — the **leftmost entry has the highest priority** and can override any component from the presets to its right.

```
activePreset: ['dark', 'modern']
```

For each component, the resolution order is:
1. **`dark`** preset — if it defines the component, use it. Done.
2. **`modern`** preset — if `dark` did not define the component, check here.
3. **`default`** preset — built-in fallback, always available.

This means: if `dark` only overrides CSS variables, all components transparently come from `modern`, and any component not in `modern` falls back to `default`. No configuration or file copying is needed for this behavior — it is automatic.

**Visual representation**:
```
┌────────────────────────────────────────────────────────┐
│  activePreset: ['cyber-brand', 'modern']               │
├──────────────┬──────────────────────────┬──────────────┤
│  cyber-brand │  modern                  │  default     │
│  (highest)   │  (base fallback)         │  (lowest)    │
├──────────────┴──────────────────────────┴──────────────┤
│  KButton resolved from:                                │
│   cyber-brand has it? → YES → use cyber-brand's KButton│
│   modern has it?      → fallback skipped               │
│                                                        │
│  KCombobox resolved from:                              │
│   cyber-brand has it? → NO                             │
│   modern has it?      → YES → use modern's KCombobox   │
│                                                        │
│  KCalendar resolved from:                              │
│   cyber-brand → NO, modern → NO                        │
│   → use default's KCalendar                            │
└────────────────────────────────────────────────────────┘
```

#### Custom Preset Folder Structure

When scaffolded via `create-preset`, the preset is created in `presets/<preset-name>` (or `app/presets/<preset-name>` if `app/` directory is used):

```
presets/
└── cyber-brand/
    ├── assets/
    │   └── css-variables.scss   ← All 22 Katlux design token categories commented out for instant customization
    └── components/              ← Empty scaffold folder ready for optional custom component overrides
```

> [!NOTE]
> **Static CSS Variables File (`assets/css-variables.scss` or `.css`)**:
> Place custom CSS variables or color themes (e.g. `--primary-500`, `--font-color-primary`) in `presets/<preset-name>/assets/css-variables.scss`.
> Scaffolding populates this file with **all Katlux design tokens in commented-out format** across 22 categories (brand palette, neutral palette, semantic status colors, typography, buttons, inputs, tables, panels, overlays, and layout dimensions) so developers can customize without consulting external documentation.
> `@katlux/toolkit` **automatically discovers and injects** this stylesheet into the application — no manual `nuxt.config.ts` setup required!
> Always scope rules under the space-separated attribute selector `[data-preset~="<preset-name>"]`. Avoid `!important` to enable smooth dynamic switching.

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

#### Programmatic Preset Registration (`registerPresetComponents`)

For multi-tenant SaaS whitelabeling or runtime-loaded micro-frontends, presets can register their components dynamically without build-time file system coupling:

```typescript
import { registerPresetComponents } from '@katlux/toolkit'
import AcmeButton from './AcmeButton.vue'

// 1. Synchronous components (e.g. pre-bundled tenant themes, zero async boundary overhead):
registerPresetComponents('tenantAcme', {
  './components/KButton/KButton.vue': AcmeButton
})

// 2. Dynamic asynchronous loaders (code-split on demand):
registerPresetComponents('tenantBeta', {
  './components/KButton/KButton.vue': () => import('./BetaButton.vue')
})
```

#### Custom and On-Demand SVG Iconography (`registerSvgIcon`)

Built-in icons are indexed in-memory at module load time. Custom or dynamically loaded icons can be registered with:

```typescript
import { registerSvgIcon } from '@katlux/toolkit'

// Synchronous custom SVG:
registerSvgIcon('custom-badge', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>')

// Dynamic asynchronous loader (fetches on-demand when rendered):
registerSvgIcon('heavy-logo', () => fetch('/icons/logo.svg').then(r => r.text()))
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

#### Custom Layout Presets & Dynamic Slot Forwarding (`KLayout`)

`KLayout` is the universal application shell component in Katlux. It is designed to be fully customizable via presets while providing zero-overhead slot forwarding.

**How Dynamic Slot Forwarding Works**:
`KLayout.global.vue` dynamically iterates over all slots provided by the consumer:
```pug
component(:is="presetComponent" v-bind="$attrs")
  template(v-for="(_, slot) in $slots" #[slot]="scope")
    slot(:name="slot" v-bind="scope")
```
This means custom presets can introduce any custom slots (e.g., `#toolbar`, `#statusbar`, `#banner`, `#right-drawer`) without modifying `@katlux/toolkit`:

```vue
<!-- presets/my-brand/components/KLayout/KLayout.vue -->
<template lang="pug">
.my-brand-layout
  .banner(v-if="$slots.banner")
    slot(name="banner")
  header.header(v-if="$slots.header")
    slot(name="header")
  nav.toolbar(v-if="$slots.toolbar")
    slot(name="toolbar")
  .body
    aside(v-if="$slots.aside")
      slot(name="aside")
    main
      slot(name="main")
        slot
    aside.drawer(v-if="$slots['right-drawer']")
      slot(name="right-drawer")
  footer(v-if="$slots.footer")
    slot(name="footer")
  .statusbar(v-if="$slots.statusbar")
    slot(name="statusbar")
</template>
```

#### Modular Structure & Subcomponent Switching in `KLayout`

When a preset or application requires significantly different layout structures (for example: standard navigation layout, dense multi-panel dashboard, and full-screen distraction-free canvas), developers can create modular subcomponents within their preset and switch between them dynamically inside `KLayout.vue`:

```
presets/my-brand/components/KLayout/
├── KLayout.vue               <-- Main preset switcher
└── structures/
    ├── LayoutStandard.vue    <-- Header + Sidebar + Main + Footer
    ├── LayoutDashboard.vue   <-- Grid + Toolbar + Right drawer
    └── LayoutCanvas.vue      <-- Fullscreen clean canvas
```

```vue
<!-- presets/my-brand/components/KLayout/KLayout.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from '#app'
import LayoutStandard from './structures/LayoutStandard.vue'
import LayoutDashboard from './structures/LayoutDashboard.vue'
import LayoutCanvas from './structures/LayoutCanvas.vue'

const props = defineProps<{
  structure?: 'standard' | 'dashboard' | 'canvas'
}>()

const route = useRoute()

const activeStructure = computed(() => {
  const mode = props.structure || route.meta.layoutStructure
  if (mode === 'dashboard') return LayoutDashboard
  if (mode === 'canvas') return LayoutCanvas
  return LayoutStandard
})
</script>

<template>
  <component :is="activeStructure">
    <template v-for="(_, slot) in $slots" #[slot]="scope">
      <slot :name="slot" v-bind="scope" />
    </template>
  </component>
</template>
```

#### Architectural Principle: Structural Preset Swapping and Slot State Reset

> [!WARNING]
> **Container Swapping and Subtree Unmounting in Vue 3**:
> In Vue 3's virtual DOM reconciliation, when a parent component's root template is swapped via `:is="presetComponent"` (which occurs whenever switching to a preset that overrides a structural container component like `KLayout`, `KPanel`, or `KGrid`), Vue treats the template as a completely new component type.
> 
> As a consequence:
> 1. **Component Lifecycle**: The previous container instance and its entire slotted VNode subtree are completely **unmounted** (`onUnmounted` fires for all slotted children) and new instances are mounted.
> 2. **Ephemeral State Loss**: Any reactive state held strictly in local component `ref()` or `reactive()` variables inside slotted components (such as an open accordion index, selected tab index in `KTabs`, or selected row IDs in a `KDatatable`) will reset to their default initial state.
> 3. **Design Contract**: This is an accepted and intended architectural behavior of dynamic preset template swapping in Katlux. Presets favor CSS token customizations for 99% of visual theming (which cause zero DOM unmounting). When a structural Vue template override is applied, template remounting occurs.
> 4. **State Persistence Best Practice**: If an application requires UI state (e.g., active tabs, table selections, filters) to survive dynamic preset switching, that state **must be held in an external state store** (such as **Pinia** or Nuxt's `useState()`), or synchronized to URL query parameters, rather than kept solely in ephemeral local component refs.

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
| **Transitions** | `--transition-fast`, `--transition-normal`, `--transition-slow`, `--transition-bounce` | Standard micro-animation transition curves |
| **Layout** | `--layout-header-height`, `--layout-header-bg`, `--layout-sidebar-width`, `--layout-sidebar-bg`, `--layout-content-bg` | Core layout container geometry and backgrounds |

### 5.3. Component-Specific Tokens

| Category | Variable Name | Description |
| --- | --- | --- |
| **Radii & Shadows** | `--border-radius-sm`, `--border-radius-md`, `--border-radius-lg`, `--border-radius-xl`, `--border-radius-full`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-xl` | Border rounding and depth elevation shadows |
| **Buttons** | `--button-border-radius`, `--button-font-size-sm`, `--button-font-size-md`, `--button-font-size-lg`, `--button-bg-default`, `--button-text-default`, `--button-hover-bg-default`, `--button-bg-primary`, `--button-text-primary`, `--button-hover-bg-primary`, `--button-bg-success`, `--button-bg-warning`, `--button-bg-danger`, `--button-bg-info`, `--button-bg-light`, `--button-bg-dark` (and corresponding `--button-text-*`, `--button-hover-bg-*`) | Button dimensions, typography, variants, and interactive states |
| **Panels & Modals** | `--panel-bg-default`, `--panel-header-bg-default`, `--panel-footer-bg-default`, `--panel-bg-primary`, `--panel-bg-success`, `--panel-bg-warning`, `--panel-bg-danger`, `--panel-bg-info`, `--panel-bg-opacity`, `--panel-blur`, `--component-overlay-bg`, `--table-overlay-bg`, `--modal-overlay-bg`, `--modal-backdrop-blur` | Panel headers/footers, component/datatable overlays, and modal backdrops |
| **Form Inputs** | `--input-bg`, `--input-border-radius`, `--input-border-color`, `--input-border`, `--input-hover-border-color`, `--input-focus-border-color`, `--input-focus-shadow`, `--input-height`, `--input-min-width`, `--input-label-color`, `--input-button-bg`, `--checkbox-bg`, `--checkbox-checked-bg`, `--checkbox-border-color`, `--checkbox-border-radius` | Textboxes, textareas, comboboxes, pickers, and checkboxes (including `--input-min-width` to prevent mobile squishing) |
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


