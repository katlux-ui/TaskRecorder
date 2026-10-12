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
