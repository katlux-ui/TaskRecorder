---
name: katlux-providers
description: Complete reference for Katlux data management architecture (@katlux/providers). Covers ADataProvider base class, all client-side and server-side data providers, RequestProvider, caching strategies, encryption, offline queue, auto-imported composables, and the API communication protocol. Use this skill for any task involving data fetching, filtering, sorting, pagination, or state management.
---

# Katlux Data Management Architecture (`@katlux/providers`)

## 3.1. Core Types & Key Interfaces

| Interface / Enum | Purpose | Key Properties / Values |
| --- | --- | --- |
| `EDataFilterOperator` | Available filter operators | `Equal` (`==`), `NotEqual` (`!=`), `GreaterThan` (`>`), `LessThan` (`<`), `GreaterThanOrEqual` (`>=`), `LessThanOrEqual` (`<=`), `In`, `NotIn`, `And`, `Or`, `Nand`, `Nor` |
| `IDataFilter` | Structured filter query | `{ operator: EDataFilterOperator, field: string \| IDataFilter[], active: boolean }` |
| `IDataSort` | Sorting configuration | `{ field: string, direction: 'asc' \| 'desc' }` |
| `IDataResult` | Standardized API response | `{ rowCount: number, rows: any[] }` |
| `ECacheStrategy` | Caching persistence tiers | `Memory`, `ServerSession`, `BrowserSession`, `LocalStorage`, `IndexedDB`, `Cookie`, `Application` |
| `IDataProviderOptions` | Constructor configuration | See table in §3.2 |
| `IKDatatableAction` | Row/Bulk action config | `{ label: string, action: Function, icon?: string, iconOnly?: boolean, type?: string, visible?: Function }` |
| `ITreeNode` | Tree node wrapper | `{ data: any, id: any, parentId: any, depth: number, hasChildren: boolean, isExpanded: boolean }` |
| `ICompositeItem`| Composite input pair | `{ selection: any, value: any }` (e.g. `{ selection: 'en', value: 'Hello' }`) |

### Standard Data Structure (`IDataResult`)
All Katlux DataProviders (and components consuming them, such as `KDatatable`, `KLineChart`, `KBarChart`, `KPieChart`, `KCombobox`, etc.) use `IDataResult` as the standard payload format:
```typescript
interface IDataResult<T = any> {
    rowCount: number // Total record count (for pagination math)
    rows: T[]       // Array of row item objects
}
```

- **`CFlatClientDataProvider.setData(data: TDataRow[])`**: Accepts an array of row objects (`TDataRow[]`) to populate local client-side data.
- **Provider-Agnostic Integration**: Katlux components (Datatables, Charts, Pickers) do NOT depend on a specific DataProvider class. They accept any DataProvider instance (`CAPIFlatServerDataProvider`, `CFlatClientDataProvider`, `CAPIFlatClientDataProvider`, `RequestProvider`, etc.) or plain reactive arrays. Internal composables (`useChartData`, `useFilterLogic`) automatically extract rows from `.pageData` or `.allData` refs.

---

## 3.2. Base Class: `ADataProvider`

`ADataProvider` is the core foundation for all data providers.

> [!IMPORTANT]
> **Framework-Agnostic Core**: `@katlux/providers` is a **100% standalone TypeScript library** with zero runtime dependencies on Vue or any framework. It can run in Node.js, CLI utilities, Vanilla JS, React, Svelte, or Vue 3 / Nuxt 3.
>
> - **Observer Pattern**: Use `provider.subscribe((state) => { ... })` to listen to updates.
> - **Auto-Bound Methods**: All provider methods (`setFilter`, `setCurrentPage`, `refresh`, etc.) are auto-bound in the constructor, making them safe to destructure directly.
> - **Pure Native State**: Provider properties are pure native TypeScript values (`pageData: T[]`, `rowCount: number`, `loading: boolean`, `currentPage: number`, etc.) with zero runtime overhead or call stack bottlenecks. Ingestion of 1,000,000 items is sub-50ms.
> - **Vue 3 Reactivity**: In Vue 3 and Nuxt 3, use the `useDataProvider` composable from `@katlux/toolkit` for idiomatic Vue reactivity, computed filtering/sorting, and automatic SSR lifecycle cleanup without memory leaks.

### Constructor Options (`IDataProviderOptions`)
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `filter` | `IDataFilter` | `null` | Initial filter configuration |
| `sortList` | `IDataSort[]` | `[]` | Initial sort configuration |
| `pageSize` | `number` | `10` | Items per page |
| `currentPage` | `number` | `1` | Starting page |
| `SSR` | `boolean` | `false` | Server-side rendering flag |
| `urlPageParam` | `string` | `undefined` | URL query key for page sync (e.g. `'p'`) |
| `cacheStrategy` | `ECacheStrategy` | `undefined` | Persistence engine |
| `cacheLifetime` | `number` | `undefined` | Cache expiration in milliseconds |
| `filterDebounce` | `number` | `300` | Debounce time in ms for `setFilter` |
| `sortDebounce` | `number` | `200` | Debounce time in ms for `setSortList` |
| `context` | `any` | `undefined` | Framework-agnostic SSR context (React SSR state, Next.js context, or Nuxt app instance) |
| `nuxtApp` | `any` | `undefined` | *(Deprecated, use `context`)* Nuxt app instance for backward compatibility |
| `refreshOnMutation` | `boolean` | `true` | Reload data after `create`/`update`/`delete` |

### State Properties (Pure native TypeScript properties)
- **`pageData`**: `T[]` - Current visible slice of data.
- **`rowCount`**: `number` - Total results (filtered count or server total).
- **`loading`**: `boolean` - Active data operation status.
- **`error`**: `any` - Last error encountered during fetch.
- **`currentPage`**: `number` - Active page index (1-based).
- **`pageSize`**: `number` - Items per page.
- **`filter`**: `IDataFilter | null` - Active filter configuration.
- **`sortList`**: `IDataSort[]` - Active multi-column sort array.
- **`urlPageParam`**: `string` - URL query key for pagination (e.g., `'p'`).
- **`SSR`**: `boolean` - Server-side rendering flag.

> **Architecture Note (Headless Data Layer)**: Selection state (`selectedRows`, `selectAll`, `selectAllScope`, `unselectedRows`) is transient UI state owned exclusively by presentation components like `KDatatable`. DataProviders remain pure headless data engines (fetching, caching, sorting, filtering, pagination) with zero selection state, ensuring multiple components (e.g. Datatable + Combobox) can safely share the same provider without cross-component selection collisions.

### Methods
- **`setFilter(filter: IDataFilter | null, immediate: boolean = false)`**: Updates filter and resets to page 1. Set `immediate: true` to bypass the 300ms debounce.
- **`setSortList(sort: IDataSort[], immediate: boolean = false)`**: Updates sorting and resets to page 1.
- **`setCurrentPage(page: number)`**: Direct page navigation.
- **`setPageSize(size: number)`**: Updates items per page; resets to page 1.
- **`loadPageData(options?)`**: (Abstract) Core logic for data retrieval. Supports `{ disableCache: true }` to force a fresh fetch.
- **`refresh(hardRefresh?: boolean)`**: Re-runs the last request and reloads data. Cache will only be overridden if `hardRefresh` is true.
- **`subscribe(listener: (state) => void): () => void`**: Subscribes a listener to provider state updates. Returns an unsubscribe function.
- **`notify()`**: Dispatches current state to all active subscribers.
- **`getState(): IDataProviderState<T>`**: Returns an immutable snapshot object of current state (`currentPage`, `pageSize`, `filter`, `sortList`).
- **`setState(partial: Partial<IDataProviderState<T>>, options?: IDataProviderSetStateOptions): void`**: Atomically updates provider state. Supports `{ silent: true }` to avoid auto-triggering data loads.
- **`onStateChange(listener: TDataProviderStateChangeListener<T>): () => void`**: Subscribes specifically to state change events, providing an array of changed keys. Returns unsubscribe function.
- **`serializeState(): string`**: Serializes active pagination, filters, and sorts to a URL query string (e.g. `page=2&pageSize=25`).
- **`deserializeState(serialized: string, options?: IDataProviderSetStateOptions): void`**: Restores provider state from a URL query string.

---

## 3.2.1. Vue 3 Integration: `useDataProvider` Composable & Pinia Store Sync

For idiomatic Vue 3 / Nuxt 3 applications, `@katlux/toolkit` provides the `useDataProvider` bridge composable with built-in bidirectional store syncing:

```typescript
import { CFlatClientDataProvider } from '@katlux/providers'
import { useDataProvider } from '#toolkit/composables/useDataProvider'
import { useCatalogStore } from '~/stores/catalog'
import { storeToRefs } from 'pinia'

const provider = new CFlatClientDataProvider({ pageSize: 10 })
provider.setData(users)

// Optional: Pass external Pinia store refs for bidirectional synchronization
const store = useCatalogStore()
const { currentPage, pageSize, filter, sortList } = storeToRefs(store)

// Idiomatic Vue 3 refs with automatic scope disposal (no SSR leaks) and recursion-safe two-way syncing:
const {
    pageData,        // ShallowRef<T[]> (current page data)
    virtualRows,     // ShallowRef<T[]> (full ordered array of visible rows for virtual scroll)
    rowCount,        // Ref<number>
    loading,         // Ref<boolean>
    error,           // Ref<any>
    currentPage,     // Ref<number> (synced with Pinia)
    pageSize,        // Ref<number> (synced with Pinia)
    filter,          // Ref<IDataFilter | null> (synced with Pinia)
    sortList,        // Ref<IDataSort[]> (synced with Pinia)
    setCurrentPage,  // (page: number) => void
    setPageSize,     // (size: number) => void
    setFilter,       // (filter: IDataFilter | null) => void
    setSortList,     // (sortList: IDataSort[]) => void
    refresh,         // (hardRefresh?: boolean) => Promise<void>
    loadPageData,    // (options?: { disableCache?: boolean }) => void
    getState,        // () => IDataProviderState<T>
    setState,        // (partial: Partial<IDataProviderState<T>>) => void
} = useDataProvider(provider, {
    currentPage,
    pageSize,
    filter,
    sortList
})
```

### Why use `useDataProvider`?
1. **Idiomatic Vue Reactivity**: Directly works with `watch()`, `computed()`, and template auto-unwrapping.
2. **Lifecycle Safety**: Subscribes to the provider and automatically cleans up via `onScopeDispose()` when the component unmounts. This completely eliminates SSR memory leaks in Nuxt.
3. **Pinia & URL Store Bridge**: Connect any external refs directly through `options`; bidirectional updates are guarded with internal recursion locks to prevent endless loops.
4. **Component Compatibility**: Katlux components like `KDatatable`, `KCombobox`, and `KProductList` consume `useDataProvider` under the hood when given a provider instance via `:dataProvider="myProvider"`.

---

## 3.2.2. React 18+ Integration: `useSyncExternalStore`

Because `ADataProvider` implements `subscribe(listener)` and `getState()`, it integrates natively with React 18+ without any external dependencies:

```tsx
import { useSyncExternalStore, useMemo } from 'react'
import { CFlatServerDataProvider } from '@katlux/providers'

// Generic React hook for any Katlux DataProvider
export function useDataProvider(provider) {
  return useSyncExternalStore(
    (onStoreChange) => provider.subscribe(onStoreChange),
    () => provider.getState(),
    () => provider.getState() // SSR snapshot
  )
}

// In any React component
export function UserTable() {
  const provider = useMemo(() => new CFlatServerDataProvider({
    pageDataHandler: async (page, pageSize, filter, sort) => {
      const res = await fetch(`/api/users?page=${page}&pageSize=${pageSize}`)
      return await res.json()
    }
  }), [])

  const { pageData, rowCount, loading, currentPage } = useDataProvider(provider)

  return (
    <div>
      {loading && <div>Loading...</div>}
      <table>
        <tbody>
          {pageData.map(row => <tr key={row.id}><td>{row.name}</td></tr>)}
        </tbody>
      </table>
      <button onClick={() => provider.setCurrentPage(currentPage + 1)}>Next</button>
    </div>
  )
}
```

---

## 3.3. Client-Side Data Providers

### `CFlatClientDataProvider`
Manages local arrays with client-side logic, extending `AEncryptedClientProvider`.
- **`setData(data: any[]): Promise<void> | void`**: Ingests dataset into provider. When encryption is enabled, eagerly encrypts designated `fields` before storing in `allData`. Plaintext never persists in `allData`. Pre-encrypted envelopes (`__encrypted: true`) pass through unchanged (idempotent). Zero overhead synchronous fast-path when encryption is disabled.
- **`setDataChunked(data: any[], options?: ISetDataChunkedOptions): Promise<void>`**: Ingests massive datasets in batches, yielding to the event loop between chunks to keep the browser UI responsive (`chunkSize`, `onProgress`, `yieldStrategy`).
- **`setEncryption(options)` / `clearEncryption()`**: Dynamically updates, rotates, or wipes cryptographic keys and cached ciphers at runtime.
- **`allData`**: `Ref<any[]>` - The complete source dataset (holds ciphertext for encrypted fields in JS memory).
- **`pageData`**: `Ref<any[]>` - Active visible page slice (lazily decrypted into plaintext on active page render). Only `pageSize` rows are plaintext in JS memory.
- **`rowMap`**: `readonly TRow[]` - Reference map array maintaining the active filtered & sorted row references. When a page is requested, a portion of this array is served directly in $O(1)$ without re-evaluating filters or sorts.
- **`updateMap()`**: Explicitly forces recalculation of the `rowMap` if items inside `allData` were modified in-place.
- **`setFilter(filter: IDataFilter | null, immediate: boolean = false)`**: Applies a structured filter. When `encryption.searchIndex: true`, performs exact match (`==`, `!=`) and substring search (`in`) on encrypted fields using HMAC-SHA256 blind index tokens and trigram sets via `CSearchIndex`. Resets to page 1.
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

### `CTreeClientDataProvider`
Builds and manages reactive trees from flat arrays, extending `CFlatClientDataProvider`.
- **`setData(data: any[]): Promise<void> | void`**: Ingests hierarchical items. Encrypts sensitive fields eagerly while preserving structural keys (`idKey`, `parentKey`) in plaintext.
- **`setDataChunked(data: any[], options?)`**: Non-blocking chunked ingestion for large trees.
- **Constructor Options (`ITreeDataProviderOptions`)**:
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `idKey` | `string` | `'id'` | Unique identifier field |
| `parentKey` | `string` | `'parentId'`| Parent reference field |
| `expandedByDefault`| `boolean` | `false` | Initial node state |
| `paginateBy` | `string` | `'all'` | `'all'` (flat) or `'root'` (hierarchical) |
| `encryption` | `IProviderEncryptionOptions` | `undefined` | AES-GCM or custom cipher encryption configuration |
- **`setFilter(filter: IDataFilter | null)`**: Applies a structured filter across tree nodes client-side. When `searchIndex: true`, matches on encrypted fields using blind index search and automatically expands parent ancestors of matching child nodes. Resets to page 1.
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

### `CAPIFlatClientDataProvider` / `CAPITreeClientDataProvider`
Specialized versions that fetch a dataset **once** from an API and then manage it locally as flat or tree data.
- **Purpose**: Ideal for small-to-medium datasets that need local filtering/sorting after an initial fetch.
- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `setAPIUrl(url)` | `string` | Sets endpoint and triggers initial fetch |
| `refresh(hardRefresh?)`| `boolean` | Manually refetch the entire dataset. Cache will only be overridden if `hardRefresh` parameter is true. |
| `setFilter(filter)` | `IDataFilter \| null` | Applies a structured filter to the locally cached dataset. Filtering runs client-side via `useFilterLogic()`. Resets to page 1. |
| `create(item)` | `any` | POST to API and update local state |
| `update(item)` | `any` | PUT to API and update local item |
| `delete(items)` | `any[]` | DELETE from API and remove locally |
- **`filter`**: `Ref<IDataFilter | null>` - The currently active filter configuration.

### Tree-Specific methods (Client Providers)
Available on `CTreeClientDataProvider` and `CAPITreeClientDataProvider`:
| Method | Params | Description |
| --- | --- | --- |
| `toggleNode(id)` | `string\|number` | Toggles node expansion |
| `expandAll()` | None | Expands all branch nodes |
| `collapseAll()` | None | Collapses the entire tree |
| `getNode(id)` | `string\|number` | Returns `ITreeNode` wrapper |
| `getChildren(id)`| `string\|number` | Returns child `ITreeNode` array |
| `isExpanded(id)` | `string\|number` | Returns current expansion state |

---

## 3.4. Server-Side Data Providers (API)

### `CAPIFlatServerDataProvider` / `CAPITreeServerDataProvider`
Handle full API integration with automatic query generation. Pagination, filtering, and sorting are executed on the server via query parameters.

- **`setAPIUrl(url: string)`**: Sets the endpoint and triggers initial load.
- **`apiUrl`**: `Ref<string>` - The active API endpoint.

| Provider Option | Type | Description |
| --- | --- | --- |
| `cacheStrategy` | `ECacheStrategy`| Persistence engine for this provider |
| `cacheLifetime` | `number` | Expiration in milliseconds |
| `refreshOnMutation`| `boolean` | Reload data after `delete`/`update` (Default: true) |

- **Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `refresh(hardRefresh?)`| `boolean` | Manual trigger for reload. Cache will only be overridden if `hardRefresh` parameter is true. |
| `loadPageData(opts)` | `{ disableCache?: boolean }` | Core logic for data retrieval |
| `create(item)` | `any` | Async POST request to creation endpoint |
| `update(item)` | `any` | Async PUT request to update endpoint |
| `delete(items)` | `any[]` | Async batch deletion via endpoint |

### `CFlatServerDataProvider`
Handler-based server-side flat data provider that delegates pagination, filtering, and sorting to a custom async handler function.
- **Purpose**: Use when API requests require custom logic, GraphQL queries, non-standard endpoints, or multi-source data aggregation where standard REST URL conventions don't apply.
- **Constructor Options (`IDataProviderOptions`)**:
| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `pageSize` | `number` | `10` | Default items per page |
| `currentPage` | `number` | `1` | Initial page number (1-based) |
| `filter` | `IDataFilter \| null` | `null` | Initial filter structure |
| `sortList` | `IDataSort[]` | `[]` | Initial sorting rules |
| `SSR` | `boolean` | `false` | Enable Nuxt SSR hydration via `getAsyncData` |
| `urlPageParam` | `string` | `''` | Optional URL query parameter for page syncing |
| `deduplicate` | `boolean` | `true` | Prevent duplicate concurrent fetches |

- **Reactive Properties**:
| Property | Type | Description |
| --- | --- | --- |
| `pageData` | `Ref<any[]>` | Current page slice of records |
| `rowCount` | `Ref<number>` | Total matching record count returned by the handler |
| `loading` | `Ref<boolean>` | Reactive fetching indicator |
| `currentPage` | `Ref<number>` | Current page index (triggers reload when modified) |
| `pageSize` | `Ref<number>` | Page size (triggers reload when modified) |
| `contextKey` | `Ref<string>` | Stable key used for Nuxt SSR hydration caching |

- **Methods**:
| Method | Parameters | Description |
| --- | --- | --- |
| `setContextKey(key)` | `string` | Sets a stable unique key for Nuxt SSR hydration |
| `setPageDataHandler(handler)` | `TPageDataHandler` | Sets the async fetching function and triggers initial load |
| `loadPageData(opts?)` | `{ disableCache?: boolean }` | Triggers the registered handler |
| `refresh(hardRefresh?)` | `boolean` | Re-runs the handler; overrides cache if `hardRefresh = true` |
| `setFilter(filter)` | `IDataFilter \| null` | Updates active filter criteria and resets to page 1 |
| `setSortList(sorts)` | `IDataSort[]` | Updates sort order and resets to page 1 |

- **Example Usage**:
  ```ts
  import { CFlatServerDataProvider } from '@katlux/providers'

  const userProvider = new CFlatServerDataProvider({
    pageSize: 15,
    currentPage: 1,
    SSR: true
  })

  // Set unique context key for SSR hydration
  userProvider.setContextKey('admin-user-list')

  // Register custom async fetcher
  await userProvider.setPageDataHandler(async (currentPage, pageSize, filter, sortList) => {
    const data = await $fetch('/api/users', {
      params: { page: currentPage, limit: pageSize, filter, sort: sortList }
    })
    return {
      rows: data.items,
      rowCount: data.total
    }
  })
  ```

### `CTreeServerDataProvider`
Hierarchical equivalent of `CFlatServerDataProvider`.
- **Purpose**: Tree-based server-side data provider delegating hierarchical data retrieval to a custom async handler function.
- **Tree Persistence**: Automatically syncs `expandedNodes` with the server via the handler.
- **Handler Signature**: `(page, size, filter, sort, treeParams) => Promise<IDataResult>`

### Provider Testing & `nuxtAppCompat` Isolation
In unit test environments (Vitest), `@katlux/providers/nuxtAppCompat` is aliased to `nuxtAppCompat.server.ts` (stub implementation). This allows unit tests to run fast, deterministic provider assertions without needing a running Nuxt Nitro engine. SSR payload hydration transfers and full browser lifecycle are verified via integration and Playwright E2E test suites.

---

## 3.5. Infrastructure Providers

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

### `RequestQueue` (Offline PWA Queue)
Static persistent queue manager for queuing mutations offline and flushing them when connectivity is restored.

- **Storage Options (`EQueueStorage`)**: `IndexedDB` (default, stored under `KatluxDB`), `LocalStorage`, `Memory`. Automatically falls back if a backend is unavailable.
- **Native State**:
  - `RequestQueue.queue`: `IQueuedOperation[]` — Pure native array of pending queued mutations.
  - `RequestQueue.deadLetterQueue`: `IDeadLetterItem[]` — Pure native array of permanently failed operations (4xx/5xx errors).
  - `RequestQueue.isFlushing`: `boolean` — Boolean flag indicating active flush state.
  - `RequestQueue.subscribe(listener: () => void): () => void` — Observer subscription hook.
- **Vue 3 Integration (`useRequestQueue` composable from `@katlux/toolkit`)**:
  ```typescript
  import { useRequestQueue } from '#toolkit/composables/useRequestQueue'

  const {
    queue,           // Ref<IQueuedOperation[]>
    deadLetterQueue, // Ref<IDeadLetterItem[]>
    isFlushing,      // Ref<boolean>
    enqueue,
    flushAll,
    flushOne,
    retryOne,
    discard,
    init,
    setStorageBackend
  } = useRequestQueue()
  ```
- **Flushing Behavior**:
  - Processed in **FIFO order** (first in, first out).
  - **Stop-on-first-error**: Execution halts immediately if an item fails to preserve queue dependency integrity.
  - **Dead-letter handling**: Server errors (4xx/5xx) move the failed operation to `deadLetterQueue` with `failedAt`, `lastError`, and `httpStatus`.
  - **Dead-letter capacity guard**: When `deadLetterQueue` reaches `MAX_DEAD_LETTER_SIZE`, subsequent additions halt to prevent silent data loss, emitting to `onError` without unhandled promise rejections.
  - **Network errors**: If fetch fails due to connectivity (no HTTP response), the item remains in `queue` for subsequent retry.
  - **Partial refresh**: Successfully processed item tags trigger `RequestProviderRegistry.notifyMutation()` immediately.
- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `init()` | None | Initializes queue storage backend and loads persisted state |
| `setStorageBackend(type)` | `EQueueStorage` | Sets storage backend (`IndexedDB`, `LocalStorage`, `Memory`) |
| `enqueue(item)` | `IQueuedOperationInput` | Adds a mutation item to the queue |
| `flushAll(options?)` | `{ tag?: string }` | Flushes queued operations in FIFO order |
| `flushOne(id)` | `string` | Dispatches a specific queued item by ID |
| `retryOne(id)` | `string` | Moves a dead-letter item back to the FRONT of the pending queue |
| `discard(id)` | `string` | Permanently removes an item from `queue` or `deadLetterQueue` |
| `reorder(ids)` | `string[]` | Reorders pending operations by ID array |
| `setMaxPayloadSize(bytes)` | `number` | Sets maximum allowed mutation payload size (default: 5MB) |
| `setMaxQueueSize(limit)` | `number` | Sets maximum pending queue capacity with FIFO eviction (default: 500) |
| `setMaxDeadLetterSize(limit)` | `number` | Sets maximum dead-letter queue capacity before halting (default: 200) |
| `onDeadLetter(cb)` | `(item, err) => void` | Event listener fired when an item enters dead-letter |
| `onFlushComplete(cb)` | `(succeededTags) => void` | Event listener fired when a flush finishes with successes |
| `onNetworkError(cb)` | `(err) => void` | Event listener fired when a flush halts due to offline network error |
| `onError(cb)` | `(err) => void` | Event listener fired on fatal queue or capacity errors |
| `onQueueFatalError(cb)` | `(err) => void` | Alias for `onError` |

### `KatluxIndexedDB`
Centralized IndexedDB singleton (`DB_NAME = 'KatluxDB'`, `DB_VERSION = 3`) that manages shared object stores (`cache`, `queue`, `dead_letter`). Prevents IndexedDB database versioning conflicts across Katlux modules.

- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `open()` | None | Opens or retrieves the shared IDBDatabase connection |
| `getStore(name, mode)`| `'cache'\|'queue'\|'dead_letter', 'readonly'\|'readwrite'` | Returns an IDBObjectStore for reading or writing |
| `clearStore(name)` | `'cache'\|'queue'\|'dead_letter'` | Clears all records in the specified object store |
| `close()` | None | Closes the open database connection |

### `EncryptionProvider` (`CWebCryptoEncryptionProvider`, `CWebCryptoAESCBCProvider`, `CRSAEncryptionProvider`, `CECDHEncryptionProvider`, `CNodeCryptoEncryptionProvider`, `CKeyManager`, `AEncryptionProvider`)
Zero-dependency, native cryptographic toolkit for end-to-end client-side, in-flight, and server-side encryption/decryption using native Web Crypto API (`crypto.subtle`) and `node:crypto`. Zero WASM, zero npm dependencies.

> [!IMPORTANT]
> **E2EE Architecture & Threat Model Boundary**:
> - **Primary Objective**: Provide robust **End-to-End Encryption (E2EE)** to prevent catastrophic server-side data leaks (database dumps, cloud infrastructure compromises, rogue backend admin access). In multi-tenant, multi-user SaaS architectures, all GDPR-protected and sensitive data is stored and relayed exclusively as ciphertext envelopes (`__encrypted: true`).
> - **Multi-User Role-Based Key Sharing**: Users with appropriate roles (defined in database permissions) can encrypt and decrypt shared tenant data. Roles may contain symmetric keys or wrapped/encrypted keys. Keys may exist in memory or be wrapped for secure transport across the network to client sessions.
> - **Asymmetric Sender Authenticity Boundary**: Hybrid asymmetric ciphers (`CRSAEncryptionProvider`, `CECDHEncryptionProvider`) provide **recipient confidentiality** (only the holder of the recipient private key can decrypt), but do **not** provide sender authenticity on their own—anyone possessing the recipient public key can encrypt envelopes. In multi-user multi-tenant architectures where write authenticity must be strictly enforced, pair asymmetric encryption with digital signatures (ECDSA/Ed25519) or symmetric tenant role keys (AES-GCM).
> - **Explicit Non-Goals (Client Endpoint Security)**: The encryption system does **not** protect against client-side compromise (OS-level trojans, hardware keyloggers, screen grabbers, or malicious browser extensions). Once data is legitimately decrypted in client DOM/memory for the authorized user to view, local endpoint security is the user's/device owner's responsibility.

> **Showcase Pages**:
> - **Overview & SSR**: `/providers/request/encryption`
> - **Symmetric**: `/providers/classes/CWebCryptoEncryptionProvider` (AES-GCM) · `/providers/classes/CWebCryptoAESCBCProvider` (AES-CBC) · `/providers/classes/CNodeCryptoEncryptionProvider` (Node Sync)
> - **Asymmetric / Hybrid**: `/providers/classes/CRSAEncryptionProvider` (RSA-OAEP) · `/providers/classes/CECDHEncryptionProvider` (ECDH)
> - **Key Management**: `/providers/classes/CKeyManager`
> - **Base & Contracts**: `/providers/classes/AEncryptionProvider` · `/providers/interfaces/IEncryptionProvider` · `/providers/interfaces/IProviderEncryptionOptions` · `/providers/interfaces/IKeyPair` · `/providers/interfaces/IKDFOptions` · `/providers/interfaces/IHKDFFromSecretOptions`

- **Available Providers**:
  - `CWebCryptoEncryptionProvider`: AES-GCM-256 with optional PBKDF2/HKDF key derivation. Built-in AEAD, 100% backward-compatible.
  - `CWebCryptoAESCBCProvider`: Authenticated AES-CBC-256 + HMAC-SHA-256 (Encrypt-then-MAC) for legacy system compatibility.
  - `CRSAEncryptionProvider`: Asymmetric RSA-OAEP-4096 + AES-GCM-256 hybrid cipher for arbitrary-sized single-recipient payloads.
  - `CECDHEncryptionProvider`: Forward-secure Elliptic Curve Diffie-Hellman (P-256/384/521) + HKDF + AES-GCM. Ephemeral key per encryption. Ideal for multi-user role sharing (e.g. Kazan Ledger Account Symmetric Key wrapping).
  - `CNodeCryptoEncryptionProvider`: Server-side synchronous AES-GCM via `node:crypto` (`encryptSync`/`decryptSync`). 100% binary-interoperable with `CWebCryptoEncryptionProvider`.
- **Provider Methods (`IEncryptionProvider` / `AEncryptionProvider`)**:
  - `encrypt(data: any, options?: IEncryptionContext): Promise<IEncryptedPayload | any>`: Encrypts data into an envelope or field-encrypted record (strictly idempotent; already-encrypted fields/envelopes are never double-encrypted). Attaches `kid` when specified.
  - `decrypt(payload: any, options?: IEncryptionContext): Promise<any>`: Decrypts envelope back into original data, immediately zeroing plaintext byte buffers in memory. Automatically leverages record-level DEK caching across multi-field records for up to 90% latency reduction.
  - `warmupKey(options?: IEncryptionContext): Promise<void>`: Pre-derives and caches CryptoKey / Buffer in memory. Supported on `CWebCrypto`, `CWebCryptoAESCBC`, and `CNodeCrypto`.
  - `isEncrypted(payload: any): boolean`: Polymorphic check if given object is an encrypted envelope. Also available as static `AEncryptionProvider.isEncrypted(payload)`.
  - `clearKeys() / dispose()`: Wipes in-memory key caches, zeroes mutable Buffer bytes, and clears sensitive asymmetric keys upon logout/session end.
  - `resolveRawKey(keyProvider?: TKeyProvider)`: (Protected on `AEncryptionProvider`) Resolves key or async keyProvider callback. Supports `string`, `Uint8Array`, `ArrayBuffer`, and `CryptoKey` without byte corruption.
  - **PEM Import/Export (`CKeyManager` / `CRSA` / `CECDH`)**:
    - `importPublicKeyFromPEM(pem, ...)`: Imports SPKI PEM string to `CryptoKey`.
    - `importPrivateKeyFromPEM(pem, ...)`: Imports PKCS#8 PEM string to `CryptoKey`.
    - `exportPublicKeyToPEM(key)`: Exports `CryptoKey` to standard SPKI PEM string.
    - `exportPrivateKeyToPEM(key)`: Exports `CryptoKey` to standard PKCS#8 PEM string.

- **Envelope Contract (`IEncryptedPayload`)**:
```ts
interface IEncryptedPayload {
  __encrypted: true
  ciphertext: string      // Base64 ciphertext (always present)
  alg: string             // 'AES-GCM' | 'AES-CBC-256+HMAC-SHA-256' | 'RSA-OAEP-4096+AES-GCM-256' | 'ECDH-P-256+AES-GCM-256'
  kid?: string            // Key identifier / version for key rotation tracking
  iv?: string             // Base64 IV
  salt?: string           // Base64 KDF salt
  kdf?: string            // 'PBKDF2' | 'HKDF'
  iter?: number           // PBKDF2 iteration count (default: 310,000, clamped [1,000, 600,000])
  tag?: string            // Explicit HMAC tag (AES-CBC)
  wrappedKey?: string     // Base64 RSA-wrapped AES key (RSA hybrid)
  sharedKey?: boolean     // Shared DEK marker for field-level encryption
  epk?: JsonWebKey        // Ephemeral public key (ECDH)
}
```

- **`IProviderEncryptionOptions`**:
```ts
interface IProviderEncryptionOptions {
  enabled?: boolean           // Master toggle (default: false)
  key?: TKeyProvider          // string | Uint8Array | ArrayBuffer | CryptoKey | (() => Promise<...>)
  kid?: string                // Key identifier / version (e.g. 'v1', 'tenant-a-key-2026')
  decryptOnSSR?: boolean      // default: false. Prevents SSR decryption unless explicitly enabled with server secrets
  fields?: string[]           // Field-level encryption: only encrypt listed fields
  searchIndex?: boolean       // Enables HMAC-SHA256 blind index and trigram search index on encrypted fields
  hmacKey?: TKeyProvider      // Optional dedicated HMAC key for search indexing (defaults to encryption key)
  algorithm?: 'AES-GCM' | string  // default: 'AES-GCM'
  customProvider?: IEncryptionProvider  // Custom cipher adapter (e.g. CRSA, CECDH, AES-CBC)
  kdf?: 'none' | 'pbkdf2' | 'hkdf'  // Key derivation strategy:
                              // - 'pbkdf2': Recommended for human passphrases/passwords (OWASP recommended rounds)
                              // - 'hkdf': For high-entropy IKM / subkey derivation (warns if used with string passwords)
                              // - 'none': When supplying pre-derived 256-bit raw keys, Buffers, or CryptoKeys
  kdfIterations?: number      // PBKDF2 rounds (default: 310,000 per OWASP, clamped [1,000, 600,000])
  kdfHash?: 'SHA-256' | 'SHA-512' // KDF hash algorithm
  kdfSalt?: string | Uint8Array | ArrayBuffer // Optional static salt (random salt in envelope if omitted)
  publicKey?: CryptoKey       // Optional public key for asymmetric encryption
  privateKey?: CryptoKey      // Optional private key for asymmetric decryption
  recipientPublicKey?: CryptoKey // Recipient public key for hybrid encryption
  recipientPrivateKey?: CryptoKey // Recipient private key for hybrid decryption
  curve?: 'P-256' | 'P-384' | 'P-521' // Curve for ECDH providers
  info?: string               // Optional context/info string for HKDF
}
```

- **Factory & Provider Creation**:
  - `createEncryptionProvider(options: IProviderEncryptionOptions): IEncryptionProvider`: Unified factory that instantiates and configures the appropriate cipher provider based on `options.algorithm` (`'AES-GCM'`, `'AES-CBC'`, `'RSA-OAEP'`, `'ECDH'`) or returns `options.customProvider`. Supports `IKeyPair` or individual keys, HKDF info, curve configuration, and KDF options.

- **Usage in DataProvider (Client & Server)**:
Supported uniformly across **all** client and server data providers:
- **Local (Non-API)**: `CFlatClientDataProvider`, `CTreeClientDataProvider` (via `AEncryptedClientProvider`)
- **API Client-Side**: `CAPIFlatClientDataProvider`, `CAPITreeClientDataProvider`
- **Server-Side**: `CAPIFlatServerDataProvider`, `CAPITreeServerDataProvider`

#### Local DataProvider Encryption Architecture
- **Eager Encryption**: `setData(rows)` encrypts designated `fields` immediately before storing in `allData`. Plaintext never persists in `allData`.
- **Non-blocking Ingestion**: `setDataChunked(rows, { chunkSize: 250, yieldStrategy: 'idle' })` yields between chunks to prevent main-thread freezing on large datasets.
- **Idempotent Ingestion**: Pre-encrypted envelopes (`__encrypted: true`, e.g. from IndexedDB or Web Workers) pass through untouched without double-encryption.
- **Lazy Page-Level Decryption**: `loadPageData()` slices `allData` and decrypts only the active page (`pageSize` rows) into `pageData`. Only visible rows are plaintext in memory.
- **Blind Index Search (`CSearchIndex`)**: When `searchIndex: true`, exact match (`==`, `!=`) and substring search (`in`) operate directly on encrypted fields via deterministic HMAC-SHA256 blind tokens and trigram sets without full dataset decryption.
- **Zero-Cost Path**: When `enabled` is false, `setData` runs 100% synchronously with zero microtask overhead.

```ts
import { CFlatClientDataProvider } from '@katlux/providers'

const customerProvider = new CFlatClientDataProvider({
  pageSize: 20,
  encryption: {
    enabled: true,
    key: 'secret-key-32-chars-long-12345!',
    kid: 'tenant-key-v1',
    fields: ['ssn', 'salary', 'creditCard'],
    searchIndex: true // Enables search/filter on encrypted fields via CSearchIndex
  }
})

// Eagerly encrypts sensitive fields; leaves id, role, department in plaintext
await customerProvider.setData(rawEmployees)

// Large dataset ingestion with progress reporting:
await customerProvider.setDataChunked(largeEmployees, {
  chunkSize: 500,
  onProgress: (p) => console.log(`Encryption progress: ${(p * 100).toFixed(0)}%`)
})

// Dynamically rotate key:
customerProvider.setEncryption({ enabled: true, key: newKey, kid: 'tenant-key-v2', fields: ['ssn', 'salary'] })

// Upon user logout / session termination:
customerProvider.clearEncryption() // Clears keys, zeroes memory, and disables encryption
```

- **Usage with RequestProvider**:
```ts
const rp = new RequestProvider()
rp.setEncryption({ enabled: true, key: 'my-secret-32-char-key!!!', kid: 'tenant-key-2026' })
// Outbound POST/PUT/PATCH bodies encrypted; encrypted responses auto-decrypted

// Upon user logout:
rp.clearEncryption() // Safely clears cached cipher instance, scoped WeakMap instances, and zeroes keys
```

#### Authenticated Additional Data (AAD) & Security Guarantees
In multi-tenant, field-encrypted, and SSR scenarios, Katlux cryptographic providers enforce strict, integration-tested security guarantees:
- **Field & Record Binding**: During value-level and field-level encryption, `AEncryptionProvider` and `CNodeCryptoEncryptionProvider` automatically bind:
  `aad:${baseAad}|record:${recordId}|field:${fieldName}`
  Where `recordId` is extracted from `record.id`, `record._id`, or `options.recordId`.
- **Transposition Tamper Resistance**: Moving or swapping an encrypted envelope from one database row to another, or from one column (`ssn`) to another (`phone`), causes AES-GCM tag verification to immediately fail with an authentication error.
- **Cache-at-Rest Full Envelope**: When caching responses where field-level encryption is active (`fields: [...]`), `RequestProvider` automatically wraps the entire object in a full envelope at rest. Neither targeted sensitive fields nor unlisted metadata fields appear as plaintext in raw storage across any client or server cache adapter.
- **Node GCM 16-Byte Tag Enforcement**: `CNodeCryptoEncryptionProvider` strictly validates a 16-byte (128-bit) authentication tag across all synchronous and asynchronous decryption paths (rejecting truncated 12, 8, or 4-byte tags).
- **Nonce Misuse Resistance**: Initialization Vectors (IVs) are freshly generated via cryptographically secure RNG per operation (12 bytes for GCM, 16 bytes for CBC) with proven uniqueness across sibling fields, batch arrays, and concurrent executions.
- **Deterministic Search Token Segregation**: `CSearchIndex` HMAC-SHA256 blind index tokens are deterministic for search matching and strictly segregated from non-deterministic ciphertext IVs.
- **Non-Extractable Tenant Keys**: `CKeyManager.generateAccountDataKey()` and `CKeyManager.unwrapAccountKeyForUser()` produce `CryptoKey` instances with `extractable: false` by default, safeguarding unwrapped symmetric tenant keys against exfiltration via developer tools or malicious extensions.
- **SSR Confidentiality & Cache Auth Guard**: With `decryptOnSSR: false` (the secure zero-trust default), plaintext is never exposed in server memory or serialized HTML hydration payloads. Requests with `cookie` or `Authorization` headers automatically bypass shared server caches (`CApplicationCache`), preventing cross-user session cache poisoning.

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

## 3.7. Auto-Imported Composables

These composables are globally available in any Nuxt app that installs `@katlux/toolkit`. No import needed.

### `useRequestProvider(provider, tags)`
Vue composable wrapper that registers a `RequestProvider` or `ADataProvider` with `RequestProviderRegistry` under the given tags. Automatically unregisters on component `onUnmounted` to prevent memory leaks in SPAs.

```typescript
// Registers provider with 'invoices' tag, automatically unregisters on unmount
const provider = useRequestProvider(myInvoiceProvider, ['invoices'])
```

### `useUnregisterProvider(provider)`
Explicitly unregisters a provider instance from `RequestProviderRegistry`. Useful for mid-lifecycle opt-outs or `<keep-alive>` component deactivation hooks (`onDeactivated`).

```typescript
onDeactivated(() => useUnregisterProvider(provider))
onActivated(() => RequestProviderRegistry.register(provider, ['invoices']))
```

### `useKatluxContext()`
Composable that returns the request-scoped H3 event context during SSR (`{ event }`), or `null` in client environments. Pass to server data providers (or `RequestProvider`) to ensure per-request in-flight deduplication isolation and prevent cookie / auth leaking across concurrent SSR user requests.

```typescript
// Provides SSR request isolation
const context = useKatluxContext()
const provider = new CAPIFlatServerDataProvider({ context })
```

### `useFilterLogic()`
The same filter engine used internally by client-side data providers. Useful for custom filtering logic.
```typescript
const { evaluateFilter, filterData, filterTreeData } = useFilterLogic()

// Filter a flat array
const { results } = filterData(myArray, myFilter)

// Filter a flat array representing a tree
const { results, expandedNodes } = filterData(myArray, myFilter, {
  treeOptions: { idKey: 'id', parentKey: 'parentId' }
})
```

### `useSortLogic()`
The same stable merge-sort engine used internally by client-side providers.
```typescript
const { sortData } = useSortLogic()
const sorted = sortData([{ field: 'name', direction: 'asc' }], myArray)
```

### `useDebounce(callback, delay)`
Returns a debounced version of any function.
```typescript
const debouncedSearch = useDebounce((text: string) => { /* ... */ }, 300)
```

### `useRemainingTime()`
Returns remaining TTL for a cache key. See `ACacheProvider.getRemainingTime(key)`.

### `useTemplate(options)`
Reactive template resolution for components.
```typescript
const { metadata, isCustomTemplate, templateName, refreshTemplate } = useTemplate({
  componentName: 'KButton',
  fallbackToDefault: true
})
```

### `usePresetComponent(name, defaultComponent)`
Resolves which preset component implementation to render for a given component name across the active preset cascade. Used internally by all global components.
- **Fast-path**: Evaluates `'default'` preset synchronously with zero glob scanning or iterations.
- **Instance Caching**: Caches `defineAsyncComponent` instances in a module-level `Map` to preserve component identity and avoid re-wrapping across re-renders.
- **Synchronous & Asynchronous Support**: Accepts both pre-bundled Vue component objects (zero async suspense boundary overhead) and dynamic loader functions registered via `registerPresetComponents`.

### `useKatluxI18n()`
Resilient, multi-tier internationalization composable providing the `$t` translation function for Katlux components and consumer applications.
- **Lookup Priority Order**:
  1. `nuxtApp.$t` or `nuxtApp.$i18n.t` (consumer's `@nuxtjs/i18n` or `vue-i18n` instance)
  2. Language-specific overrides: `appConfig.katluxToolkit.translations[locale][key]`
  3. Flat custom overrides: `appConfig.katluxToolkit.translations[key]`
  4. Built-in localized dictionaries (supports 23+ locales: `en`, `es`, `fr`, `de`, `pt`, `it`, `nl`, `pl`, `ru`, `uk`, `zh`, `ja`, `ko`, `hi`, `bn`, `id`, `vi`, `th`, `sv`, `da`, `fi`, `cs`, `el`, `tr`)
  5. Built-in English default dictionary fallback
  6. Raw key fallback
- **Usage**:
```typescript
const { t } = useKatluxI18n()
const greeting = t('Welcome back, {name}!', { name: 'Alex' })
```

### `useRequestQueue()`
Vue composable interface for the offline mutation queue manager (`RequestQueue`). Enables queuing API mutations while offline and automatically flushing them when connectivity is restored.
- **Reactive State & Methods**:
```typescript
const {
  queue,           // Ref<IQueuedOperation[]> - Pending queued mutations
  deadLetterQueue, // Ref<IDeadLetterItem[]> - Permanently failed operations
  isFlushing,      // Ref<boolean> - True while active flush is in progress
  enqueue,         // (item: IQueuedOperationInput) => Promise<string>
  flushAll,        // (options?: { tag?: string }) => Promise<void>
  flushOne,        // (id: string) => Promise<void>
  retryOne,        // (id: string) => Promise<void>
  discard,         // (id: string) => Promise<void>
  setStorageBackend// (type: EQueueStorage) => void
} = useRequestQueue()
```

---

## 3.8. API Communication Protocol (Server-Side)
When using `CAPIFlatServerDataProvider` or `CAPITreeServerDataProvider`, the requested URL will include the following query string parameters.

### Standard Parameters (Flat & Tree)
| Parameter | Type | Description |
| --- | --- | --- |
| `pageNumber` | `number` | Current 1-based page index |
| `pageSize` | `number` | Items per page (0 = no pagination) |
| `filter` | `JSON` | Serialized `IDataFilter` object |
| `sortList` | `JSON` | Serialized `IDataSort[]` array |

### Tree-Specific Parameters
| Parameter | Type | Description |
| --- | --- | --- |
| `expandedNodes` | `JSON` | Stringified array of expanded node IDs |
| `parentKey` | `string` | Field key for ancestor reference |
| `idKey` | `string` | Field key for unique identifier |
| `paginateBy` | `string` | `'all'` or `'root'` |
| `expandedByDefault`| `boolean` | Initial expansion state |

### Filter JSON Structure Example
```json
{
  "operator": "in",
  "field": { "product_name": "mont" },
  "active": true
}
```

### Complex Filter (OR) Example
```json
{
  "operator": "or",
  "field": [
    { "operator": "==", "field": { "status": "active" }, "active": true },
    { "operator": "==", "field": { "priority": "high" }, "active": true }
  ],
  "active": true
}
```
