---
name: katlux-presets
description: Complete reference for the Katlux preset and theming system. Covers creating custom presets via the CLI, the fallback/cascade resolution stack, folder structure, CSS variable override patterns, runtime switching, programmatic preset registration, custom SVG icons, and advanced KLayout slot forwarding. Use this skill for any task involving visual theming, design customization, or layout architecture.
---

# Katlux Toolkit: Preset System

Katlux uses a unified **preset** system to allow full visual customization without forking components. Each component has a `*.global.vue` wrapper that delegates rendering to a preset-specific implementation via `usePresetComponent()`.

- [Step-by-step: Creating a Preset from Scratch](creating-a-preset.md)

## Unified Preset Architecture

> [!IMPORTANT]
> **Any Preset Can Be Token-Only**:
> Katlux does **not** differentiate between "token presets" and "structural template presets".
> - **Any preset can be token-only**: If a preset only defines CSS variables/SCSS in `assets/css-variables.scss` and contains no `components/` directory, it is a token-only preset (e.g., the official `@katlux/preset-dark` package is purely token-based).
> - **Any preset can optionally override components**: Simply add `components/<ComponentName>/<ComponentName>.vue`.
> - All presets share the exact same architecture, directory conventions, and automatic cascading resolution.

---

## Scaffolding a Custom Preset (CLI & MCP Tool)

Katlux preset scaffolding uses a single source of truth (`createPreset` engine). Custom presets can be generated via CLI command or programmatically via Katlux MCP server tool:

### Option A: CLI Tool (`create-preset`)
```bash
# Scaffolding based on another preset (e.g., 'modern'):
npx @katlux/toolkit create-preset cyber-brand --base=modern

# Scaffolding without a base preset (falls back directly to 'default'):
npx @katlux/toolkit create-preset cyber-brand
```

### Option B: Model Context Protocol (MCP) Tool (`katlux_create_preset`)
```json
// Call katlux_create_preset tool on @katlux/mcp server:
{
  "name": "cyber-brand",
  "base": "modern"
}
```
*The MCP tool calls the core `createPreset` engine directly, returning created file paths, starter CSS tokens, and ready-to-copy `app.config.ts` configuration.*

> [!WARNING]
> **Zero-Copy Fallback Architecture**:
> When a preset is based on another preset via `--base=<base-preset>`, **do NOT copy any files, tokens, or components from the base preset**.
> Katlux resolves presets via a cascading priority stack. Copying base files creates technical debt and prevents upstream improvements. Inheritance is handled exclusively via `activePreset` configuration in `app.config.ts`.

---

## How Presets Are Activated & Fallback Mechanics

### 1. When Based on Another Preset (`--base=<base-preset>`)

Configure `app.config.ts` with a **multiple preset configuration** (array where child preset precedes the base):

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

### 2. When No Base Preset is Provided

```typescript
// app.config.ts
export default defineAppConfig({
	katluxToolkit: {
		presetList: [
			{ name: 'Default', value: 'default' },
			{ name: 'Cyber Brand', value: 'cyber-brand' },
		],
		activePreset: 'cyber-brand',
	},
})
```
- Any unspecified token or component automatically falls back directly to the built-in `default` preset.

---

## Override Priority Stack

When `activePreset` is an **array**, presets are applied as a **priority stack** — the **leftmost entry has the highest priority**.

```
activePreset: ['dark', 'modern']
```

Resolution order for each component:
1. **`dark`** preset — if it defines the component, use it. Done.
2. **`modern`** preset — if `dark` did not define the component, check here.
3. **`default`** preset — built-in fallback, always available.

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

---

## Custom Preset Folder Structure

When scaffolded via `create-preset`, the preset is created in `presets/<preset-name>`:

```
presets/
└── cyber-brand/
    ├── assets/
    │   └── css-variables.scss   ← All 22 Katlux design token categories commented out for instant customization
    └── components/              ← Empty scaffold folder ready for optional custom component overrides
```

> [!NOTE]
> **Static CSS Variables File (`assets/css-variables.scss` or `.css`)**:
> Place custom CSS variables in `presets/<preset-name>/assets/css-variables.scss`.
> Scaffolding populates this file with **all Katlux design tokens in commented-out format** across 22 categories.
> `@katlux/toolkit` **automatically discovers and injects** this stylesheet — no manual `nuxt.config.ts` setup required!
> Always scope rules under the space-separated attribute selector `[data-preset~="<preset-name>"]`. Avoid `!important`.

---

## Custom Preset Component File Format

Each component override is a standard Vue 3 SFC located at `presets/<preset-name>/components/<ComponentName>/<ComponentName>.vue`:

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

---

## Switching Presets at Runtime

```typescript
const appConfig = useAppConfig()

// Switch to a single preset
appConfig.katluxToolkit.activePreset = 'modern'

// Switch to a preset stack
appConfig.katluxToolkit.activePreset = ['dark', 'modern']
```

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

## Programmatic Preset Registration (`registerPresetComponents`)

For multi-tenant SaaS whitelabeling or runtime-loaded micro-frontends:

```typescript
import { registerPresetComponents } from '@katlux/toolkit'
import AcmeButton from './AcmeButton.vue'

// 1. Synchronous components (pre-bundled tenant themes):
registerPresetComponents('tenantAcme', {
  './components/KButton/KButton.vue': AcmeButton
})

// 2. Dynamic asynchronous loaders (code-split on demand):
registerPresetComponents('tenantBeta', {
  './components/KButton/KButton.vue': () => import('./BetaButton.vue')
})
```

---

## Custom and On-Demand SVG Iconography (`registerSvgIcon`)

```typescript
import { registerSvgIcon } from '@katlux/toolkit'

// Synchronous custom SVG:
registerSvgIcon('custom-badge', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>')

// Dynamic asynchronous loader (fetches on-demand when rendered):
registerSvgIcon('heavy-logo', () => fetch('/icons/logo.svg').then(r => r.text()))
```

---

## Built-in Preset Packages

| Preset Value | Package | Description |
| --- | --- | --- |
| `'default'` | _(built into `@katlux/toolkit`)_ | The baseline preset; always available as a final fallback |
| `'modern'` | `@katlux/preset-modern` | Clean modern design with gradients and smooth animations |
| `'dark'` | `@katlux/preset-dark` | Sleek dark mode styling |

```bash
npm install @katlux/preset-modern@alpha
npm install @katlux/preset-dark@alpha
```

---

## Custom Layout Presets & Dynamic Slot Forwarding (`KLayout`)

`KLayout.global.vue` dynamically iterates over all slots provided by the consumer:
```pug
component(:is="presetComponent" v-bind="$attrs")
  template(v-for="(_, slot) in $slots" #[slot]="scope")
    slot(:name="slot" v-bind="scope")
```
This means custom presets can introduce any custom slots (e.g., `#toolbar`, `#statusbar`, `#banner`, `#right-drawer`) without modifying `@katlux/toolkit`.

### Example Custom KLayout Preset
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
    aside.drawer(v-if="$slots['right-drawer']")
      slot(name="right-drawer")
  footer(v-if="$slots.footer")
    slot(name="footer")
  .statusbar(v-if="$slots.statusbar")
    slot(name="statusbar")
</template>
```

### Modular Structure & Subcomponent Switching in `KLayout`

For significantly different layout structures, create modular subcomponents:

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

---

## Presetting Composables

### `usePresetComponent(name, defaultComponent)`
Resolves which preset component implementation to render for a given component name across the active preset cascade. Used internally by all global components.
- **Fast-path**: Evaluates `'default'` preset synchronously with zero glob scanning or iterations.
- **Instance Caching**: Caches `defineAsyncComponent` instances in a module-level `Map` to preserve component identity and avoid re-wrapping across re-renders.
- **Synchronous & Asynchronous Support**: Accepts both pre-bundled Vue component objects (zero async suspense boundary overhead) and dynamic loader functions registered via `registerPresetComponents`.

### `useTemplate(options)`
Reactive template resolution for components.
```typescript
const { metadata, isCustomTemplate, templateName, refreshTemplate } = useTemplate({
  componentName: 'KButton',
  fallbackToDefault: true
})
```

