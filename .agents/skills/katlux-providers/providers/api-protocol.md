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
