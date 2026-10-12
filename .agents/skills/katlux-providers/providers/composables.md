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
