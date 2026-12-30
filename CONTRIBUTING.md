# Contributing to TaskRecorder

Thank you for your interest in contributing to TaskRecorder!

## Development Setup

1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Before Opening a Pull Request

- Run unit tests: `npm run test:unit`
- Verify the production build passes: `npm run build`
- If modifying task flows, check BDD scenarios: `npm run test:bdd`
- Keep changes focused and follow the existing code style (Pug templates, Nuxt 3 `<script setup>`, Katlux design tokens).

## Reporting Issues

Open an issue at https://github.com/katlux-ui/TaskRecorder/issues with clear reproduction steps, expected vs. actual behavior, and your Node.js/browser version.

For security issues, please follow [SECURITY.md](./SECURITY.md) instead of opening a public issue.
