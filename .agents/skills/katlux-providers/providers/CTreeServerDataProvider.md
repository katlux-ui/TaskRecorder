### `CTreeServerDataProvider`
Hierarchical equivalent of `CFlatServerDataProvider`.
- **Purpose**: Tree-based server-side data provider delegating hierarchical data retrieval to a custom async handler function.
- **Tree Persistence**: Automatically syncs `expandedNodes` with the server via the handler.
- **Handler Signature**: `(page, size, filter, sort, treeParams) => Promise<IDataResult>`
