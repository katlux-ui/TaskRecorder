### `CacheProvider` (Interface: `ACacheProvider`)
Standard interface for persistence strategies. **Note**: `ACacheProvider` is an abstract class and cannot be instantiated with `new`.

- **`CacheProviderFactory`**: The primary way to obtain a cache provider instance. Unused cache drivers are dynamically loaded and tree-shaken from initial application bundles.
  - `CacheProviderFactory.getProvider(strategy: ECacheStrategy | string): Promise<ACacheProvider | null>`: Asynchronously loads and returns the singleton instance for the specified strategy.
  - `CacheProviderFactory.getProviderSync(strategy: ECacheStrategy | string): ACacheProvider | undefined`: Synchronously returns the singleton instance if already loaded.
  - `CacheProviderFactory.registerDriver(strategy: string, loaderOrClass)`: Registers a custom cache strategy driver or pre-loaded class.
  - `CacheProviderFactory.clearInstances()`: Clears the singleton cache.
- **Direct Access**: Individual providers (e.g., `CMemoryCache`, `CLocalStorageCache`) can also be accessed via their static `getInstance()` method.

> [!NOTE]
> All `CacheProvider` methods are asynchronous and return a **Promise**. This is required to support non-blocking storage engines like **IndexedDB**.

- **Supported Strategies & Execution Scopes**:
  - **Server-Side Caches (Stateful Node.js Runtimes)**:
    - `Application`: Global server-level cache (`CApplicationCache`). Shared across all visitors on the Node.js server (e.g. homepage featured product lists). Never hydrated to the client. Note: In-memory server caches are not supported on stateless/serverless runtimes (e.g. Cloudflare Workers).
    - `ServerSession`: Per-session server-side in-memory cache (`CServerSessionCache`). Emulates traditional server sessions (PHP-style) keyed by session ID. Confined strictly to the server — all methods are server-only with zero client execution paths. Never hydrated to the client. Uses lazy TTL eviction on `get()` and bounded LRU eviction (`MAX_SERVER_SESSIONS = 5000`) on `set()` — no background timers. Note: Not supported on stateless/serverless runtimes.
  - **Client-Side Caches (Browser Execution)**:
    - `BrowserSession`: Tab-lifetime browser cache (`CBrowserSessionCache`). Backed by `window.sessionStorage` with prefix `'bscache:'`. On the server during SSR, `set()` writes only to the SSR context payload; on first client-side `get()` miss, the entry is promoted from the payload into `sessionStorage` (hydration). All other server-side methods are no-ops.
    - `Memory`: In-memory storage (`CMemoryCache`). Kept in client memory; cleared on page reload. On the server, strictly scoped to the per-request SSR payload for client hydration.
    - `LocalStorage`: Browser `localStorage` (`CLocalStorageCache`). Persistent across browser restarts and tabs.
    - `IndexedDB`: Large-scale browser storage (`CIndexedDBCache`, managed via `KatluxIndexedDB`).
    - `Cookie`: Browser cookies with optional server-side read/write via `h3` (`CCookieCache`). Configurable `sameSite`, `secure` (auto-detected), `httpOnly`, `path` — see *Cookie Security Options* below.
- **Methods (All return `Promise`)**:
| Method | Params | Description |
| --- | --- | --- |
| `get<T>(key)` | `string` | Retrieves cached value |
| `set<T>(key, val, life)`| `string, any, number`| Persists value with lifetime (ms) |
| `remove(key)` | `string` | Evicts specific entry |
| `removeByPrefix(pre)`| `string` | Bulk eviction (e.g., by resource URL) |
| `getRemainingTime(key)`| `string` | Returns remaining TTL in ms |
| `cleanupExpired()` | None | Purges stale entries |
| `getKeyList()` | None | Returns all active cache keys |

#### Cookie Security Options (`CCookieCache`)
Cookie flags are plain constructor options on the cache itself; there is no separate session layer:

```typescript
import { CCookieCache } from '@katlux/providers'

const cache = new CCookieCache({ sameSite: 'strict', path: '/app' })
```

| Option | Default | Notes |
| --- | --- | --- |
| `sameSite` | `'lax'` | `'strict' \| 'lax' \| 'none'`. First line of CSRF defense for cookie-authenticated requests. |
| `secure` | auto | Follows the request protocol (https => `Secure`). On the server it uses h3 `getRequestProtocol` (honours `x-forwarded-proto`); on the client `location.protocol`. Set `true`/`false` to force. |
| `httpOnly` | `true` | **Server-written cookies only.** Browsers do not let `document.cookie` set `HttpOnly`, so client writes ignore it. Because of this, a cookie written on the server is not readable by `CCookieCache.get()` in the browser. |
| `path` | `'/'` | Cookie path scope. |

> [!WARNING]
> Do not keep auth tokens in `BrowserSession`, `LocalStorage`, `Memory`, or a client-written `Cookie`: any XSS can read them. Keep credentials in a server-set `HttpOnly` cookie. The cache strategies are for **application data** (query results, table pages, chart series), not identity. Cookies are also capped at ~4 KB and are sent on every request, so `CCookieCache` skips oversized writes.

> [!NOTE]
> CSRF tokens and Content Security Policy headers are application/server concerns and are intentionally not part of `@katlux/providers`. See the *Security* section in the `katlux-config` skill.

#### Registering a Custom Cache Strategy

To create a custom caching backend (e.g. Redis, WebWorker, LRU cache, or multi-tab BroadcastChannel), follow these three steps:

**Step 1 — Subclass `ACacheProvider`**:
Implement all abstract methods and provide a static `getInstance()` method.

```typescript
import { ACacheProvider, type ICacheEntry } from '@katlux/providers'

export class CMyCustomCache extends ACacheProvider {
	private static instance: CMyCustomCache | null = null
	private storage = new Map<string, ICacheEntry<any>>()

	public static getInstance(): CMyCustomCache {
		if (!this.instance) {
			this.instance = new CMyCustomCache()
		}
		return this.instance
	}

	async getKeyList(nuxtApp?: any): Promise<string[]> {
		return Array.from(this.storage.keys())
	}

	async get<T>(key: string, nuxtApp?: any): Promise<T | null> {
		const entry = this.storage.get(key)
		if (!entry) return null
		if (Date.now() > entry.timestamp + entry.lifetime) {
			this.storage.delete(key)
			return null
		}
		return entry.data as T
	}

	async set<T>(key: string, data: T, lifetime: number, nuxtApp?: any): Promise<void> {
		this.storage.set(key, { data, timestamp: Date.now(), lifetime })
	}

	async remove(key: string, nuxtApp?: any): Promise<void> {
		this.storage.delete(key)
	}

	async removeByPrefix(prefix: string, nuxtApp?: any): Promise<void> {
		for (const key of this.storage.keys()) {
			if (key.startsWith(prefix)) this.storage.delete(key)
		}
	}

	async getRemainingTime(key: string, nuxtApp?: any): Promise<number | null> {
		const entry = this.storage.get(key)
		if (!entry) return null
		const remaining = (entry.timestamp + entry.lifetime) - Date.now()
		return remaining > 0 ? remaining : null
	}

	async cleanupExpired(): Promise<void> {
		const now = Date.now()
		for (const [key, entry] of this.storage.entries()) {
			if (now > entry.timestamp + entry.lifetime) {
				this.storage.delete(key)
			}
		}
	}
}
```

**Step 2 — Register with `CacheProviderFactory`**:
You can register custom drivers at app bootstrap or inside a Nuxt plugin.

- **Option A (Recommended for code-splitting)**: Register an async dynamic loader:
  ```typescript
  // plugins/custom-cache.ts
  import { defineNuxtPlugin } from '#app'
  import { CacheProviderFactory } from '@katlux/providers'

  export default defineNuxtPlugin(() => {
  	CacheProviderFactory.registerDriver('MyCustom', async () => {
  		const { CMyCustomCache } = await import('~/services/cache/CMyCustomCache')
  		return CMyCustomCache
  	})
  })
  ```

- **Option B (Synchronous pre-loaded driver)**: Register the class directly:
  ```typescript
  import { CacheProviderFactory } from '@katlux/providers'
  import { CMyCustomCache } from '~/services/cache/CMyCustomCache'

  CacheProviderFactory.registerDriver('MyCustom', CMyCustomCache)
  ```

**Step 3 — Consume the Strategy**:
Pass the strategy name to any provider or fetch directly via `CacheProviderFactory`:

```typescript
// 1. With RequestProvider:
const request = new RequestProvider('MyCustom' as any, 60_000)
// or dynamically:
request.setCacheProvider('MyCustom' as any)

// 2. With Data Providers:
const dataProvider = new CAPIFlatServerDataProvider({
	pageSize: 20,
	cacheStrategy: 'MyCustom' as any,
	cacheLifetime: 300_000
})

// 3. Directly via CacheProviderFactory:
const cache = await CacheProviderFactory.getProvider('MyCustom')
await cache?.set('my-key', { sample: 123 }, 60_000)
```

---
