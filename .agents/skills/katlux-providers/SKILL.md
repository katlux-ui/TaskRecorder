---
name: katlux-providers
description: Complete reference and atomic index for Katlux data management architecture (@katlux/providers). Links to dedicated specifications for ADataProvider, client/server providers, caching tiers, encryption, and auto-imported composables.
---

# Katlux Data Management Architecture (`@katlux/providers`) Master Index

> **Atomic Architecture**: Data providers and architectural subsystems are divided into atomic, focused specification files under [`providers/`](providers/). To minimize token consumption and avoid context bloat, read **only** the atomic provider file needed for your task.

---

## 1. Core Architecture & Base Engine

| Specification | Description | Primary Use Case | Spec Link |
| :--- | :--- | :--- | :--- |
| `ADataProvider` | Core abstract base class | Foundation for all providers. Constructor options, native state properties, observer events, URL serialization | [ADataProvider.md](providers/ADataProvider.md) |
| Core Types & Interfaces | Standard interfaces and enums | `IDataResult`, `IDataFilter`, `IDataSort`, `ECacheStrategy`, filter operators | [types.md](providers/types.md) |
| `useDataProvider` | Vue 3 reactivity bridge composable | Binds native `ADataProvider` to Vue refs (`pageData`, `loading`, `rowCount`), Pinia store sync, SSR cleanup | [useDataProvider.md](providers/useDataProvider.md) |
| React 18+ Integration | React integration guide | `useSyncExternalStore` binding for zero-overhead React 18+ concurrent rendering | [react-integration.md](providers/react-integration.md) |

---

## 2. Client-Side Data Providers

| Class | Description | Caching / Performance | Spec Link |
| :--- | :--- | :--- | :--- |
| `CFlatClientDataProvider` | In-memory client data engine | Instant sorting, complex AST filtering, local pagination for preloaded arrays | [CFlatClientDataProvider.md](providers/CFlatClientDataProvider.md) |
| `CTreeClientDataProvider` | Hierarchical client tree engine | Parent-child relationship management, recursive expansion, tree filtering | [CTreeClientDataProvider.md](providers/CTreeClientDataProvider.md) |
| `CAPIFlatClientDataProvider` | Remote fetch with client-side ops | Fetches dataset from API once, then performs all filtering/sorting locally | [CAPIFlatClientDataProvider.md](providers/CAPIFlatClientDataProvider.md) |

---

## 3. Server-Side Data Providers

| Class | Description | Protocol / Backend | Spec Link |
| :--- | :--- | :--- | :--- |
| `CAPIFlatServerDataProvider` | Remote HTTP REST flat server provider | Offloads pagination, sorting, and filter AST to backend endpoints via HTTP GET/POST | [CAPIFlatServerDataProvider.md](providers/CAPIFlatServerDataProvider.md) |
| `CFlatServerDataProvider` | Base remote server data provider | Generic server provider extensible for custom network layers (GraphQL, gRPC, RPC) | [CFlatServerDataProvider.md](providers/CFlatServerDataProvider.md) |
| `CTreeServerDataProvider` | Remote hierarchical tree server provider | Server-side lazy loading of child tree nodes and sub-branches | [CTreeServerDataProvider.md](providers/CTreeServerDataProvider.md) |
| API Communication Protocol | Standard query params & filter JSON AST | Specification for backend developers to implement Katlux-compatible endpoints | [api-protocol.md](providers/api-protocol.md) |
| Provider Testing Isolation | Test patterns & `nuxtAppCompat` | Safe unit testing of server providers without full Nuxt runtime overhead | [testing-isolation.md](providers/testing-isolation.md) |

---

## 4. Infrastructure & Security Services

| Service | Description | Security / Features | Spec Link |
| :--- | :--- | :--- | :--- |
| `RequestProvider` | Resilient HTTP networking client | Request deduplication, automatic retries, exponential backoff, circuit breaking | [RequestProvider.md](providers/RequestProvider.md) |
| `RequestQueue` | Offline PWA operation queue | Queues mutations offline in IndexedDB, auto-flushes on reconnect | [RequestQueue.md](providers/RequestQueue.md) |
| `KatluxIndexedDB` | High-performance IndexedDB wrapper | Client-side persistent storage for offline data and large cache entries | [KatluxIndexedDB.md](providers/KatluxIndexedDB.md) |
| `CacheProvider` | Tiered multi-layer caching engine | Memory, BrowserSession, LocalStorage, IndexedDB, Cookie tiers | [caching.md](providers/caching.md) |
| `EncryptionProvider` & `CKeyManager` | WebCrypto & NodeCrypto cryptographic suite | AES-GCM 256-bit field/payload encryption, built-in keyring rotation, strict decryption, dynamic AAD, zero-leak ADEK re-wrapping, RFC 8785 JCS access grants, domain-separated derivation | [encryption.md](providers/encryption.md) |

---

## 5. Auto-Imported Composables

| Composable | Description | Link |
| :--- | :--- | :--- |
| `useFilterLogic()`, `useSortLogic()` | Headless composables for input search & sort state | [composables.md](providers/composables.md) |
| `useDebounce()`, `useRemainingTime()` | Timing utilities for input throttling and session expiry | [composables.md](providers/composables.md) |
| `useKatluxContext()`, `useKatluxI18n()` | Global context, active preset, and locale formatting | [composables.md](providers/composables.md) |
| `useRequestProvider()`, `useRequestQueue()` | Global request client registry and offline sync queue access | [composables.md](providers/composables.md) |
