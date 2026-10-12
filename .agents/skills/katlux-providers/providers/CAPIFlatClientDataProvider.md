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
