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
