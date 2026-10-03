# Katlux AI Rules

When working on this project, you must adhere strictly to the Katlux framework guidelines, development standards, and architectural patterns.

## Reference Guides & Skills

Do not use the deprecated monolithic `KATLUX_AI_REFERENCE.md`. Instead, refer to the modular Katlux skills and the skills index:

- **[Katlux Skills Index](../skills/KATLUX_INDEX.md)**: Master index of all available Katlux skills.

### Available Skills
Load and consult only the skill(s) relevant to your current task:

- **[katlux-config](../skills/katlux-config/SKILL.md)**: Project configuration, `nuxt.config.ts`, `app.config.ts`, packages, and development standards.
- **[katlux-components](../skills/katlux-components/SKILL.md)**: UI component APIs (props, slots, events, examples) for all Katlux Vue components.
- **[katlux-providers](../skills/katlux-providers/SKILL.md)**: Data management, `ADataProvider`, client/server data providers, composables, caching, encryption, and API protocols.
- **[katlux-presets](../skills/katlux-presets/SKILL.md)**: Theming system, custom presets, CSS variable cascade, runtime switching, and layout slots.
- **[katlux-tokens](../skills/katlux-tokens/SKILL.md)**: CSS design tokens, custom properties, and styling guidelines.

## Core Development Standards

1. **Template & Syntax**: Always use Pug (`lang="pug"`) and tab indentation for components.
2. **Design Tokens & Styling**: Always use Katlux design tokens and CSS variables (e.g. `var(--primary-500)`); avoid hardcoded colors and ad-hoc inline styles.
3. **Data Management**: Rely on `@katlux/providers` (`CClientDataProvider`, `CAPIFlatServerDataProvider`, etc.) for data fetching, caching, filtering, and pagination.
4. **Accessibility & i18n**: Implement proper WAI-ARIA roles, keyboard navigation, and translation functions (`t('...')`) for all user-facing text and labels.
