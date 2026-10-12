### `RequestQueue` (Offline PWA Queue)
Static persistent queue manager for queuing mutations offline and flushing them when connectivity is restored.

- **Storage Options (`EQueueStorage`)**: `IndexedDB` (default, stored under `KatluxDB`), `LocalStorage`, `Memory`. Automatically falls back if a backend is unavailable.
- **Native State**:
  - `RequestQueue.queue`: `IQueuedOperation[]` — Pure native array of pending queued mutations.
  - `RequestQueue.deadLetterQueue`: `IDeadLetterItem[]` — Pure native array of permanently failed operations (4xx/5xx errors).
  - `RequestQueue.isFlushing`: `boolean` — Boolean flag indicating active flush state.
  - `RequestQueue.subscribe(listener: () => void): () => void` — Observer subscription hook.
- **Vue 3 Integration (`useRequestQueue` composable from `@katlux/toolkit`)**:
  ```typescript
  import { useRequestQueue } from '#toolkit/composables/useRequestQueue'

  const {
    queue,           // Ref<IQueuedOperation[]>
    deadLetterQueue, // Ref<IDeadLetterItem[]>
    isFlushing,      // Ref<boolean>
    enqueue,
    flushAll,
    flushOne,
    retryOne,
    discard,
    init,
    setStorageBackend
  } = useRequestQueue()
  ```
- **Flushing Behavior**:
  - Processed in **FIFO order** (first in, first out).
  - **Stop-on-first-error**: Execution halts immediately if an item fails to preserve queue dependency integrity.
  - **Dead-letter handling**: Server errors (4xx/5xx) move the failed operation to `deadLetterQueue` with `failedAt`, `lastError`, and `httpStatus`.
  - **Dead-letter capacity guard**: When `deadLetterQueue` reaches `MAX_DEAD_LETTER_SIZE`, subsequent additions halt to prevent silent data loss, emitting to `onError` without unhandled promise rejections.
  - **Network errors**: If fetch fails due to connectivity (no HTTP response), the item remains in `queue` for subsequent retry.
  - **Partial refresh**: Successfully processed item tags trigger `RequestProviderRegistry.notifyMutation()` immediately.
- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `init()` | None | Initializes queue storage backend and loads persisted state |
| `setStorageBackend(type)` | `EQueueStorage` | Sets storage backend (`IndexedDB`, `LocalStorage`, `Memory`) |
| `enqueue(item)` | `IQueuedOperationInput` | Adds a mutation item to the queue |
| `flushAll(options?)` | `{ tag?: string }` | Flushes queued operations in FIFO order |
| `flushOne(id)` | `string` | Dispatches a specific queued item by ID |
| `retryOne(id)` | `string` | Moves a dead-letter item back to the FRONT of the pending queue |
| `discard(id)` | `string` | Permanently removes an item from `queue` or `deadLetterQueue` |
| `reorder(ids)` | `string[]` | Reorders pending operations by ID array |
| `setMaxPayloadSize(bytes)` | `number` | Sets maximum allowed mutation payload size (default: 5MB) |
| `setMaxQueueSize(limit)` | `number` | Sets maximum pending queue capacity with FIFO eviction (default: 500) |
| `setMaxDeadLetterSize(limit)` | `number` | Sets maximum dead-letter queue capacity before halting (default: 200) |
| `onDeadLetter(cb)` | `(item, err) => void` | Event listener fired when an item enters dead-letter |
| `onFlushComplete(cb)` | `(succeededTags) => void` | Event listener fired when a flush finishes with successes |
| `onNetworkError(cb)` | `(err) => void` | Event listener fired when a flush halts due to offline network error |
| `onError(cb)` | `(err) => void` | Event listener fired on fatal queue or capacity errors |
| `onQueueFatalError(cb)` | `(err) => void` | Alias for `onError` |
