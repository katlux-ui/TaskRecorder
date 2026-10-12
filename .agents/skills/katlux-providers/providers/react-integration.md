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
