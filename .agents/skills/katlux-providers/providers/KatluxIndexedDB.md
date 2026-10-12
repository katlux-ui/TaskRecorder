### `KatluxIndexedDB`
Centralized IndexedDB singleton (`DB_NAME = 'KatluxDB'`, `DB_VERSION = 3`) that manages shared object stores (`cache`, `queue`, `dead_letter`). Prevents IndexedDB database versioning conflicts across Katlux modules.

- **Static Methods**:
| Method | Params | Description |
| --- | --- | --- |
| `open()` | None | Opens or retrieves the shared IDBDatabase connection |
| `getStore(name, mode)`| `'cache'\|'queue'\|'dead_letter', 'readonly'\|'readwrite'` | Returns an IDBObjectStore for reading or writing |
| `clearStore(name)` | `'cache'\|'queue'\|'dead_letter'` | Clears all records in the specified object store |
| `close()` | None | Closes the open database connection |
