---
name: katlux-config
description: Katlux Toolkit project configuration, development standards, and installable packages reference. Use this skill when setting up nuxt.config.ts, app.config.ts, or when you need to know which packages to install.
---

# Katlux Toolkit: Project Configuration & Development Standards

## Development Standards (Toolkit, Presets, Blocks)

1. **Mandatory Testing**: Every component (whether in `@katlux/toolkit`, presets, or blocks) requires unit and edge-case test coverage to guarantee full functionality and prevent regressions.
2. **Accessibility & WAI-ARIA**: All components implement appropriate WAI-ARIA roles (`role="dialog"`, `role="tablist"`, `role="grid"`, etc.), focus traps, keyboard navigation (`Enter`, `Space`, `Escape`), and accessible input clips (never `display: none` on interactive inputs).
3. **Translation-First Labels & Clean Props**: User-facing UI text, `aria-label`s, placeholders, empty state messages, button labels, and JS/TS strings use internationalization translation functions (`t('...')` / `:aria-label="t('...')"`). Avoid hardcoded English strings, static fallbacks (`|| ''`), or bloating props with extra label fields.
4. **CSS Variables Usage & Preset Selectors**: Styling properties (colors, fonts, sizes, borders, border-radii, shadows, gaps, margins, paddings, transitions) use CSS variables (e.g. `var(--primary-500)`, `var(--border-radius-md)`, `var(--component-gap)`). Preset root selectors use space-separated attribute selectors (`[data-preset~="preset-name"]`) rather than substring matching (`*=`). Avoid `!important` on preset theme rules to enable dynamic preset switching.
5. **No Deep Relative Imports**: Avoid deep relative imports (e.g. `../../../../composables/...`). Always use workspace or framework module aliases (such as `#toolkit/composables/...`, `#toolkit/components/...`, etc.) for clean, maintainable import paths.

## Template & Indentation Standards

1. **Template**: Always use **Pug** (`lang="pug"`).
2. **Indentation**: Use **Tabs**.
3. **Pug Tip**: Use `v-pre` on code blocks: `pre(v-pre) code {{ content }}`.
4. **Binding**: Bind DataProviders: `KDatatable(:dataProvider="myProvider")`.

---

## `nuxt.config.ts`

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

---

## `app.config.ts`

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

---

## Security & Content Security Policy (CSP) Standards

1. **Cookie Security & CSRF**:
   - Keep authentication credentials in a **server-set `HttpOnly` cookie**, never in `localStorage`/`sessionStorage`/client-written cookies (readable by any XSS).
   - For cookies written through `CCookieCache`, flags are constructor options: `sameSite` (default `'lax'`), `secure` (auto-detected from the request protocol), `httpOnly` (default `true`, server writes only), `path`. See the `katlux-providers` skill.
   - `SameSite=Lax`/`Strict` is the baseline CSRF defense. For stricter needs (token-based CSRF), use a Nuxt-level module such as `nuxt-security` rather than rolling your own in the app.

2. **Content Security Policy (CSP)**:
   - Configure CSP headers in `nuxt.config.ts` (via `routeRules` or server middleware) to prevent XSS and malicious inline scripts:
   ```typescript
   export default defineNuxtConfig({
     routeRules: {
       '/**': {
         headers: {
           'Content-Security-Policy': [
             "default-src 'self'",
             "script-src 'self'",
             "style-src 'self' 'unsafe-inline'",
             "img-src 'self' data: https:",
             "font-src 'self' https: data:",
             "connect-src 'self'",
             "frame-ancestors 'none'",
             "base-uri 'self'",
             "form-action 'self'"
           ].join('; ')
         }
       }
     }
   })
   ```

3. **SVG & Rich Text Sanitization**:
   - Treat any `v-html` with unverified input as unsafe. `KIcon` passes its SVG string through `sanitizeHtml()` (`@katlux/toolkit`, `runtime/utils/sanitize.ts`), a best-effort **regex** filter that strips `<script>`/`<iframe>`-style tags, `on*=` handlers and plain `javascript:` URIs.
   - **Limitation:** it is not a full HTML sanitizer — it does not catch every vector (e.g. `<svg/onload=…>` or entity-encoded `javascript:` URIs). Only feed it developer-controlled icon markup; use a real allowlist sanitizer such as DOMPurify for user-generated HTML.

---

## Installable Katlux Packages

| Package Name | Current Version | Description | Installation Command |
| --- | --- | --- | --- |
| `@katlux/toolkit` | `0.1.1-alpha.138` | Core Nuxt module, UI toolkit, presets, and components | `npm install @katlux/toolkit@alpha` |
| `@katlux/providers` | `0.1.1-alpha.126` | Core data providers, client caching, and state structures | `npm install @katlux/providers@alpha` |
| `@katlux/preset-modern` | `0.1.1-alpha.113` | Modern design preset and styling variables | `npm install @katlux/preset-modern@alpha` |
| `@katlux/preset-dark` | `0.1.1-alpha.44` | Sleek Dark Mode design preset | `npm install @katlux/preset-dark@alpha` |
| `@katlux/block-charts` | `0.1.1-alpha.113` | Pre-built charting block components | `npm install @katlux/block-charts@alpha` |
| `@katlux/block-ecommerce` | `0.1.1-alpha.113` | Pre-built eCommerce block components | `npm install @katlux/block-ecommerce@alpha` |
| `@katlux/mcp` | `0.1.0-alpha.18` | Model Context Protocol server for AI assistant integration | `npm install @katlux/mcp@alpha` |

> [!NOTE]
> Katlux packages are currently published under the `@alpha` tag on NPM. Always append `@alpha` or the specific version tag when adding dependencies.

---

## Monorepo Development Workflow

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

---

## Typecheck Scopes & Verification Commands

The repository enforces three distinct typecheck scopes to guarantee type safety across packages, tests, and the consuming showcase Nuxt application:

| Scope | Script | Command | Purpose |
| :--- | :--- | :--- | :--- |
| **Root (Packages & Tests)** | `npm run typecheck` | `vue-tsc --noEmit` | Validates all packages (`packages/**`) and integration tests (`tests/**`), excluding `apps/**`. |
| **Strict Providers Package** | `npm run typecheck:providers` | `tsc -p packages/katlux-providers/tsconfig.json --noEmit` | Strict mode check on `@katlux/providers` source and unit specs. |
| **Showcase Application** | `npm run typecheck:showcase` | `npx nuxi prepare apps/showcase && vue-tsc --noEmit -p apps/showcase/tsconfig.json` | Validates the showcase Nuxt app including layouts, pages, and components using generated `.nuxt` types. |
| **Complete Monorepo Suite** | `npm run typecheck:all` | Runs all three scopes sequentially | Enforced in GitHub Actions CI (`.github/workflows/ci.yml`) on every push and PR. |

