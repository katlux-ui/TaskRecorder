### Provider Testing & `nuxtAppCompat` Isolation
In unit test environments (Vitest), `@katlux/providers/nuxtAppCompat` is aliased to `nuxtAppCompat.server.ts` (stub implementation). This allows unit tests to run fast, deterministic provider assertions without needing a running Nuxt Nitro engine. SSR payload hydration transfers and full browser lifecycle are verified via integration and Playwright E2E test suites.

---

## 3.5. Infrastructure Providers
