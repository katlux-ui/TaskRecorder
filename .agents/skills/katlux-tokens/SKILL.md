---
name: katlux-tokens
description: Complete CSS Custom Properties and design tokens reference for the Katlux Toolkit. Covers all color tokens, typography/spacing/layout tokens, component-specific tokens (buttons, inputs, panels, datatables), and override patterns. Use this skill when writing styles, overriding CSS variables, or building custom presets.
---

# Katlux Toolkit: CSS Custom Properties / Design Tokens Reference

Katlux Toolkit uses CSS Custom Properties (`var(--variable-name)`) scoped to `[data-preset]` root selectors for dynamic, runtime theming.

> [!IMPORTANT]
> **Never use hardcoded hex colors or arbitrary px values in components; always use these semantic tokens.**

---

## 5.1. Color Tokens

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
| **Semantic Shades** | `--success-500`, `--warning-500`, `--danger-500`, `--info-500` | Direct semantic shade references (used by validation states) |
| **Font Colors** | `--font-color-primary`, `--font-color-secondary`, `--font-color-heading`, `--font-color-light` | Theme-aware text colors |
| **Surface & Borders**| `--background-color`, `--background-color-light`, `--background-color-medium`, `--background-color-dark`, `--border-color-light`, `--border-color-medium`, `--border-color-dark` | Surface backgrounds and structural border dividers |
| **Border** | `--border-color` | Default border color |

---

## 5.2. Typography, Spacing & Layout Tokens

| Category | Variable Name | Description |
| --- | --- | --- |
| **Typography** | `--font-family`, `--font-family-mono` | Main and monospace font stacks |
| **Font Sizes** | `--font-size-xs`, `--font-size-sm`, `--font-size-md`, `--font-size-lg`, `--font-size-xl` | Text sizes (`10px` / `12px` / `14px` / `16px` / `18px` default) |
| **Font Weights** | `--font-weight-normal`, `--font-weight-medium`, `--font-weight-semibold`, `--font-weight-bold` | Font weights (`400` / `500` / `600` / `700`) |
| **Gaps & Spacing** | `--gap-sm`, `--gap-md`, `--gap-lg`, `--gap-xl`, `--grid-gap`, `--component-gap` | Uniform layout and component spacing |
| **Transitions** | `--transition-fast`, `--transition-normal`, `--transition-slow`, `--transition-bounce` | Standard micro-animation transition curves |
| **Layout** | `--layout-header-height`, `--layout-header-bg`, `--layout-sidebar-width`, `--layout-sidebar-bg`, `--layout-content-bg` | Core layout container geometry and backgrounds |

---

## 5.3. Component-Specific Tokens

| Category | Variable Name | Description |
| --- | --- | --- |
| **Radii & Shadows** | `--border-radius-sm`, `--border-radius-md`, `--border-radius-lg`, `--border-radius-xl`, `--border-radius-full`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-xl` | Border rounding and depth elevation shadows |
| **Buttons** | `--button-border-radius`, `--button-font-size-sm`, `--button-font-size-md`, `--button-font-size-lg`, `--button-bg-default`, `--button-text-default`, `--button-hover-bg-default`, `--button-bg-primary`, `--button-text-primary`, `--button-hover-bg-primary`, `--button-bg-success`, `--button-bg-warning`, `--button-bg-danger`, `--button-bg-info`, `--button-bg-light`, `--button-bg-dark` (and corresponding `--button-text-*`, `--button-hover-bg-*`) | Button dimensions, typography, variants, and interactive states |
| **Panels & Modals** | `--panel-bg-default`, `--panel-header-bg-default`, `--panel-footer-bg-default`, `--panel-bg-primary`, `--panel-bg-success`, `--panel-bg-warning`, `--panel-bg-danger`, `--panel-bg-info`, `--panel-bg-opacity`, `--panel-blur`, `--component-overlay-bg`, `--table-overlay-bg`, `--modal-overlay-bg`, `--modal-backdrop-blur` | Panel headers/footers, overlays, and modal backdrops |
| **Form Inputs** | `--input-bg`, `--input-border-radius`, `--input-border-color`, `--input-border`, `--input-hover-border-color`, `--input-focus-border-color`, `--input-focus-shadow`, `--input-height`, `--input-min-width`, `--input-label-color`, `--input-button-bg`, `--checkbox-bg`, `--checkbox-checked-bg`, `--checkbox-border-color`, `--checkbox-border-radius` | Textboxes, textareas, comboboxes, pickers, and checkboxes |
| **Datatables** | `--table-border-color`, `--table-header-bg`, `--table-header-color`, `--table-row-bg`, `--table-row-alt-bg`, `--table-row-hover-bg`, `--table-row-selected-bg`, `--table-row-text-color` | Datatable headers, rows, alternating row colors, and selections |

---

## 5.4. Overriding Design Tokens

### Global Preset Override
Redefine variables under the `[data-preset="preset-name"]` selector in your preset's `assets/scss/css-variables.scss`:

```scss
/* presets/modern/assets/scss/css-variables.scss */
[data-preset="modern"] {
  --primary-500: #8b5cf6;       // Custom primary brand color
  --border-radius-md: 12px;     // Custom card corner rounding
  --input-bg: #f1f5f9;          // Custom form field background
}
```

> [!TIP]
> Use `[data-preset~="preset-name"]` (space-separated attribute selector) when your preset name may appear alongside other preset names in the same attribute. Never use `*=` (substring matching). Avoid `!important` to enable smooth dynamic preset switching.

### Component-Level Override
Apply scoped variable overrides directly to a CSS class or component container:

```scss
/* Scoped component override */
.custom-hero-card {
  --panel-bg-default: #1e293b;
  --font-color-primary: #ffffff;
  --button-bg-primary: #ec4899;
}
```

---

## Quick Reference: Most Commonly Used Tokens

```scss
// Brand
--primary-500       // Main brand color
--accent-500        // Accent/highlight color

// Text
--font-color-primary     // Primary text
--font-color-secondary   // Secondary/muted text
--font-color-heading     // Heading text

// Surfaces
--background-color       // Page/app background
--background-color-light // Lighter surface (cards, panels)
--border-color           // Default border

// Spacing
--gap-sm    // Small gap (e.g. 4px or 8px)
--gap-md    // Medium gap (e.g. 12px or 16px)
--gap-lg    // Large gap (e.g. 24px)
--gap-xl    // Extra-large gap

// Shape
--border-radius-md  // Standard radius for inputs, buttons
--border-radius-lg  // Larger radius for cards, panels

// Shadows
--shadow-sm   // Subtle depth
--shadow-md   // Standard card shadow
--shadow-lg   // Elevated/modal shadow

// Animation
--transition-fast    // Quick micro-interaction
--transition-normal  // Standard hover/focus transition

// Semantic
--success-500   // Green (validation success)
--warning-500   // Yellow (validation warning)
--danger-500    // Red (validation error, danger)
--info-500      // Blue (informational)
```
