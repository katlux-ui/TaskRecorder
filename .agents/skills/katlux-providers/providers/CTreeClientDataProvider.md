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
