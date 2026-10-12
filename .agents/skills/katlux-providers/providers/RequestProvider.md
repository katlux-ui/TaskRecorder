### `RequestProvider`
The core engine for all HTTP communication, supporting deduplication, tag-based registry auto-refreshes, offline mutation queuing, and caching.
- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `registerRequest<T>(url, opts)` | `string, IRequestOptions` | Executes a request with deduplication, offline enqueuing (for mutations with `queue: true`), or tag-based registry notifications |
| `setCacheProvider(provider)` | `ACacheProvider \| ECacheStrategy` | Configures global caching strategy |
| `setCacheLifetime(ms)` | `number` | Sets default global expiration (milliseconds) |
| `setDeduplicate(bool)` | `boolean` | Toggle request deduplication |
| `onDataReceived(cb)` | `(data: any, generation?: number) => void` | Registers a callback triggered when data is successfully received (passes request generation if available) |
| `refresh(hardRefresh)` | `boolean` | Re-runs the last request. Cache will only be overridden if `hardRefresh` parameter is true. |

- **Constructor**: `new RequestProvider(provider?, lifetime?, deduplicate?, tags?)`
  - `provider`: `ACacheProvider | ECacheStrategy` — optional default cache backend
  - `lifetime`: `number` — optional default cache lifetime in ms
  - `deduplicate`: `boolean` — optional deduplication toggle (default `true`)
  - `tags`: `string[]` — optional tag array for subscription to `RequestProviderRegistry`

- **`IRequestOptions` Properties**:
| Property | Type | Description |
| --- | --- | --- |
| `method` | `string` | HTTP method (`'GET'`, `'POST'`, `'PUT'`, `'DELETE'`, `'PATCH'`. Default: `'GET'`) |
| `body` | `any` | Request body data |
| `query` | `Record<string, any>` | URL query parameters |
| `headers` | `Record<string, string>` | Custom HTTP headers |
| `cacheStrategy` | `ECacheStrategy` | Override global strategy for this request |
| `lifetime` | `number` | Override global expiration for this request |
| `key` | `string` | Custom unique key for caching/deduplication |
| `cacheKey` | `string` | Namespace/context key for shared cache storage |
| `deduplicate` | `boolean` | Override global deduplication setting |
| `disableCache` | `boolean` | Explicitly override cache for this request |
| `tags` | `string[]` | Associated tags for invalidation / auto-refresh upon mutation |
| `queue` | `boolean` | When true (for non-GET requests), enqueues the mutation into `RequestQueue` instead of dispatching immediately |
| `label` | `string` | Human-readable description for queued mutation display in UI |
| `nuxtApp` | `any` | Nuxt app instance — enables SSR cookie forwarding via h3 |
| `_generation` | `number` | Internal request generation counter to discard stale responses |

### `RequestProviderRegistry`
Framework-agnostic static registry mapping active `RequestProvider` instances to tag arrays. When mutations complete (or offline queues flush), `RequestProviderRegistry` automatically triggers `refresh(true)` on all matching registered GET providers.

- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `register(provider, tags)` | `RequestProvider, string[]` | Subscribes a provider instance to the specified tags |
| `unregister(provider)` | `RequestProvider` | Removes a provider instance from the registry |
| `notifyMutation(tags)` | `string[]` | Refreshes all GET providers registered under any of the specified tags (deduplicated) |
| `refreshByTag(tag)` | `string` | Refreshes all GET providers registered under the given tag |
| `getEntries()` | None | Returns all active `{ provider, tags }` registry entries |
| `clear()` | None | Clears all registered providers |
