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
