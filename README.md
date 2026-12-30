# TaskRecorder

A client-side **Nuxt 3** demonstration application showcasing the [Katlux UI Toolkit](https://katlux.dev) (`@katlux/toolkit`, `@katlux/providers`, `@katlux/preset-modern`, and `@katlux/preset-dark`).

## Features Demonstrated

- **High-scale virtualization (`KDatatable`):** Handles up to 5,000,000 generated tasks in memory using `CFlatClientDataProvider`, `shallowRef`, and `Object.freeze`.
- **Interactive Gantt chart (`KGantt`):** Resource scheduling with drag-and-drop rescheduling, resizing, conflict prevention, and dynamic person scaling.
- **Multi-day calendar (`KCalendar`):** Defined days, marked task dates, recurring events, and task detail modals.
- **Web Worker data generation:** Offloads bulk record synthesis to background Web Workers to keep the UI responsive.
- **Client-side encryption demo:** Exercises `@katlux/providers` encryption (`AES-GCM`, `AES-CBC`, and `NODE-CRYPTO` via a browser polyfill) with raw ciphertext inspection.
- **Runtime theming:** Dynamic switching between Default, Modern, Dark, and custom presets (`blue-monkey`, `red-monkey`, `cyber-brand`).

> **Demo disclaimer:** All data is generated locally in memory with no backend or persistent storage. The hardcoded encryption keys (e.g. `katlux-default-test-key-2026`) and the browser `node:crypto` shim in `app/polyfills/node-crypto.ts` are **for demonstration and testing only**—do not use them in production.

## Prerequisites

- **Node.js** `>= 20.19.0` (tested on Node 22 / 24)
- **npm**

## Setup

```bash
npm install
```

## Development

Start the dev server at `http://localhost:3000`:

```bash
npm run dev
```

## Build & Preview

```bash
npm run build
npm run preview
```

To generate a static build:

```bash
npm run generate
```

## Testing

```bash
npm test            # Run all Vitest tests
npm run test:unit   # Unit tests (tests/unit)
npm run test:bdd    # Cucumber BDD scenarios (features/)
npm run test:e2e    # Selenium E2E tests (requires a running server and webdriver)
```

## Project Structure

- `app/` — Nuxt 3 application source (`pages/`, `layouts/`, `composables/`, `presets/`, `workers/`, `polyfills/`)
- `docs/` — Additional usage notes
- `features/` — Gherkin feature files and Cucumber step definitions
- `tests/` — Unit, BDD, and E2E tests

## Links

- Katlux UI: https://katlux.dev
- Repository: https://github.com/katlux-ui/TaskRecorder

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

[MIT](./LICENSE) — Copyright (c) 2026 Katlux UI
