### Form Validation Directives & Semantic Classes
- Form components automatically apply semantic class names matching validation state:
  - `is-success`: Border and focus rings use `var(--success-500)`.
  - `is-warning`: Border and focus rings use `var(--warning-500)`.
  - `is-error`: Border and focus rings use `var(--danger-500)`.
- Use universal validation props (`:validation="state"` and `:validationText="msg"`) across all input components.
