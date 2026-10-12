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
