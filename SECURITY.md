# Security Policy

## Scope

TaskRecorder is a **client-side demonstration application** for the Katlux UI Toolkit. All task data is synthesized in memory and no user accounts, servers, or persistent databases are included.

- Hardcoded encryption keys (such as `katlux-default-test-key-2026`) are **demo/test placeholders** only.
- `app/polyfills/node-crypto.ts` is a browser compatibility shim built on `node-forge` for demonstration purposes and is not intended as a production cryptography library.

## Reporting a Vulnerability

If you discover a security vulnerability in this repository or in a Katlux package used here, please report it privately via GitHub Security Advisories on https://github.com/katlux-ui/TaskRecorder/security/advisories rather than filing a public issue.

Please include reproduction steps and impact details so we can investigate promptly.
