# Katlux Toolkit: Skills Index

> [!NOTE]
> This file is **auto-generated** by `npx @katlux/toolkit katlux-add-ref`.
> Do not edit manually — re-run the command to update.

## Katlux MCP Server (Recommended for AI Agents)

When the **Katlux MCP Server** (`katlux` / `@katlux/mcp`) is configured in your agent environment, **always call MCP tools first** instead of loading full `SKILL.md` reference files. MCP tools return exact, atomic schemas on demand, saving up to ~93% context tokens and preventing hallucinations.

| MCP Tool | Purpose & Usage | Token Advantage |
| --- | --- | --- |
| `katlux_get_component` | Exact API schema (props, slots, events, examples) for any Katlux component (e.g. `KDatatable`, `KButton`, `KSelect`) | ~200 tokens vs 28k in `katlux-components` |
| `katlux_list_components` | Discover components filtered by category (`form`, `data`, `layout`, `navigation`, `feedback`, `charts`, `ecommerce`) or search query | ~150 tokens vs reading entire docs |
| `katlux_get_provider` | Data provider architecture, constructor options, caching, encryption, and recipes for `ADataProvider`, `CFlatClientDataProvider`, `CAPIFlatServerDataProvider` | ~400 tokens vs 15k in `katlux-providers` |
| `katlux_list_icons` | Fuzzy search available SVG icons for `KIcon` and `icon` props | ~100 tokens vs guessing icon names |
| `katlux_get_tokens` | CSS design tokens by category (`color`, `surface`, `border`, `typography`, `button`, `input`, `table`, `other`) | ~300 tokens vs 6k in `katlux-tokens` |
| `katlux_scaffold` | Boilerplate code generator for common patterns (`datatable-page`, `form-with-validation`, `tree-explorer`, `chart-dashboard`) | Clean boilerplate with zero prompt bloat |
| `katlux_validate_code` | Self-correction linter checking Pug/Vue code against component APIs, providers, and token rules | Catches errors before user sees them |
| `katlux_create_preset` | Scaffolds a new visual theme preset with directory structure and CSS token overrides | Automates theming setup |

## Available Skills (Fallback & Deep Architectural Context)

If the Katlux MCP server is unavailable in the environment, or when deep architectural narratives, end-to-end design patterns, or framework config guidelines are needed, load only the specific skill relevant to your task:

| Skill | Description | When to Use |
| --- | --- | --- |
| [katlux-config](katlux-config/SKILL.md) | Project setup, `nuxt.config.ts`, `app.config.ts`, packages, dev workflow | Setting up the project, installing packages, monorepo commands |
| [katlux-components](katlux-components/SKILL.md) | All UI component APIs (props, slots, events, examples) | Working with any Katlux Vue component |
| [katlux-providers](katlux-providers/SKILL.md) | Data management, `ADataProvider`, all provider classes, composables, caching, encryption, API protocol | Data fetching, filtering, sorting, pagination, state management |
| [katlux-presets](katlux-presets/SKILL.md) | Preset system, creating custom presets, runtime switching, KLayout slot forwarding | Visual theming, design customization, layout architecture |
| [katlux-tokens](katlux-tokens/SKILL.md) | CSS custom properties and design tokens reference | Writing styles, overriding CSS variables |

## How to Work Efficiently

1. **MCP Tools First**: Query `katlux_get_component` or `katlux_get_provider` to verify prop types, slots, and events before writing or editing code.
2. **Icon & Token Lookup**: Use `katlux_list_icons` to verify icon names and `katlux_get_tokens` for theme variables instead of guessing or hardcoding styles.
3. **Self-Validation**: Run `katlux_validate_code` on newly generated Pug/Vue templates to self-correct issues before delivering code.
4. **Fallback to Skills**: Only load full `SKILL.md` files when designing complex workflows, setting up new repositories (`katlux-config`), or when MCP tools are not registered in the environment.
