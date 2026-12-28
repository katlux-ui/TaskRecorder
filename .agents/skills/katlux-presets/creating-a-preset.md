# Creating a Custom Katlux Preset from Scratch

This guide details how to create and maintain a custom preset in a Katlux project from scratch, covering both **project-level presets** (in a Nuxt application) and **reusable standalone npm preset packages**.

---

## 1. Overview of Katlux Presets

Katlux presets are designed around a **zero-copy, cascading fallback** architecture:
- **Token-Only by default**: Over 90% of theming is handled purely through CSS custom properties without modifying component templates.
- **Selective Component Overrides**: You only create component templates (`.vue` files) for the specific components you want to restructure or customize beyond CSS.
- **Automatic Fallback Cascade**: Any token or component not defined in your preset automatically cascades back to the base preset (e.g. `modern`) or the built-in `default` preset.

---

## 2. Quick Scaffolding

### Option A: Using the CLI
Run the `create-preset` command from the root of your project:

```bash
# Based on 'modern' preset
npx @katlux/toolkit create-preset my-brand --base=modern

# Or without a base (falls back directly to 'default')
npx @katlux/toolkit create-preset my-brand
```

### Option B: Using the MCP Tool
If you have Katlux MCP installed:
```json
{
  "name": "my-brand",
  "base": "modern"
}
```
Tool: `katlux_create_preset`

---

## 3. Directory Structure

A project preset lives in the `presets/` folder at your project root:

```text
presets/
└── my-brand/
    ├── assets/
    │   └── css-variables.scss       # Design tokens scoped to the preset
    └── components/                  # Optional component template overrides
        ├── KButton/
        │   └── KButton.vue
        └── KLayout/
            └── KLayout.vue
```

> [!NOTE]
> `@katlux/toolkit` **automatically discovers and injects** stylesheets found in `presets/<preset-name>/assets/css-variables.scss` (or `.css`). No manual import in `nuxt.config.ts` is required.

---

## 4. Step 1: Defining Design Tokens (`css-variables.scss`)

All CSS custom properties must be scoped to the preset's attribute selector: `[data-preset~="<preset-name>"]`.

```scss
/* presets/my-brand/assets/css-variables.scss */

[data-preset~="my-brand"] {
  /* 1. Brand Colors */
  --primary-50: #eef2ff;
  --primary-500: #6366f1;
  --primary-600: #4f46e5;
  --primary-700: #4338ca;

  /* 2. Surfaces & Backgrounds */
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
  --border-color: #e2e8f0;

  /* 3. Typography & Spacing */
  --font-family-base: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --border-radius-sm: 6px;
  --border-radius-md: 10px;
  --border-radius-lg: 16px;

  /* 4. Component-Specific Tokens */
  --button-padding: 0.625rem 1.25rem;
  --button-radius: var(--border-radius-md);
  --button-bg-primary: var(--primary-500);
  --button-color-primary: #ffffff;
}
```

> [!TIP]
> Always use `[data-preset~="my-brand"]` (space-separated attribute selector) to support preset stacks like `activePreset: ['my-brand', 'dark']`. Avoid using `!important`.

---

## 5. Step 2: Overriding Component Templates (Optional)

You only need to add components if you want to alter the DOM structure, replace internal sub-elements, or customize behavior beyond CSS variables.

### Folder and Naming Conventions
- Component overrides are **case-sensitive**.
- The path must follow: `presets/<preset-name>/components/<ComponentName>/<ComponentName>.vue`.
- Example: `presets/my-brand/components/KButton/KButton.vue`.

### Writing a Component Template
Use the component's logic props and standard slots.

```vue
<!-- presets/my-brand/components/KButton/KButton.vue -->
<template lang="pug">
button.KButton.my-brand(
  :type="type"
  :class="[buttonClasses, customClasses]"
  :disabled="disabled || loading"
  @click="handleClick"
)
  span.k-spinner(v-if="loading")
  slot(name="prefix")
  slot
  slot(name="suffix")
</template>

<script lang="ts" setup>
interface ButtonProps {
  type?: 'button' | 'submit' | 'reset'
  buttonClasses?: any
  disabled?: boolean
  loading?: boolean
  customClasses?: string
  handleClick?: (e: MouseEvent) => void
}

withDefaults(defineProps<ButtonProps>(), {
  type: 'button',
  disabled: false,
  loading: false
})
</script>

<style lang="scss" scoped>
.KButton.my-brand {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--gap-sm, 0.5rem);
  padding: var(--button-padding);
  border-radius: var(--button-radius);
  font-family: var(--font-family-base);
  transition: all 0.2s ease-in-out;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);
  }
}
</style>
```

---

## 6. Step 3: Registering & Activating the Preset (`app.config.ts`)

Enable your preset in your project's `app.config.ts`:

### A. When Based on Another Preset (e.g. `modern`)
```typescript
// app.config.ts
export default defineAppConfig({
  katluxToolkit: {
    presetList: [
      { name: 'Default', value: 'default' },
      { name: 'Modern', value: 'modern' },
      { name: 'My Brand', value: ['my-brand', 'modern'] }
    ],
    // Priority: my-brand -> modern -> default
    activePreset: ['my-brand', 'modern']
  }
})
```

### B. When Standalone (Direct Fallback to `default`)
```typescript
// app.config.ts
export default defineAppConfig({
  katluxToolkit: {
    presetList: [
      { name: 'Default', value: 'default' },
      { name: 'My Brand', value: 'my-brand' }
    ],
    activePreset: 'my-brand'
  }
})
```

---

## 7. Creating an Installable NPM Preset Package

If you are developing a standalone preset package (e.g. `@my-org/katlux-preset-corp`):

### 1. Package Directory Structure
```text
katlux-preset-corp/
├── package.json
├── src/
│   ├── module.ts                 # Nuxt module definition
│   └── runtime/
│       ├── assets/
│       │   └── css-variables.scss
│       ├── components/
│       │   └── KButton/KButton.vue
│       └── plugin.ts             # Runtime component registration
```

### 2. Runtime Plugin (`src/runtime/plugin.ts`)
Register component loaders using `registerPresetComponents`:

```typescript
import { defineNuxtPlugin } from '#app'
// @ts-ignore
import { registerPresetComponents } from '#imports'

export default defineNuxtPlugin(() => {
  const loaders = {
    './components/KButton/KButton.vue': () => import('./components/KButton/KButton.vue')
  }

  if (typeof registerPresetComponents === 'function') {
    registerPresetComponents('corp', loaders)
  }
})
```

### 3. Nuxt Module (`src/module.ts`)
Inject the stylesheet and register the runtime plugin:

```typescript
import { defineNuxtModule, createResolver, addPlugin } from '@nuxt/kit'

export default defineNuxtModule({
  meta: {
    name: '@my-org/katlux-preset-corp',
    configKey: 'katluxPresetCorp'
  },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    // Automatically inject CSS variables
    nuxt.options.css = nuxt.options.css || []
    nuxt.options.css.push(resolver.resolve('./runtime/assets/css-variables.scss'))

    // Register runtime plugin
    addPlugin(resolver.resolve('./runtime/plugin'))
  }
})
```

---

## 8. Best Practices Checklist

- [ ] **Do not copy entire base presets**: Only write tokens you intend to customize. Let uncustomized tokens fall back.
- [ ] **Scope to `[data-preset~="name"]`**: Avoid unscoped root styles or `!important`.
- [ ] **Preserve logic and props**: When overriding a component template, maintain the props and slot signatures exposed by the component logic layer.
- [ ] **Persist dynamic UI state externally**: Switching presets with structural component overrides causes container unmounting; keep transient state (active tabs, table selections) in Pinia or URL query params.
