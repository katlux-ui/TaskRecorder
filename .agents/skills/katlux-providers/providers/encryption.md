### `EncryptionProvider` (`CWebCryptoEncryptionProvider`, `CWebCryptoAESCBCProvider`, `CRSAEncryptionProvider`, `CECDHEncryptionProvider`, `CNodeCryptoEncryptionProvider`, `CKeyManager`, `AEncryptionProvider`)
Zero-dependency, native cryptographic toolkit for end-to-end client-side, in-flight, and server-side encryption/decryption using native Web Crypto API (`crypto.subtle`) and `node:crypto`. Zero WASM, zero npm dependencies.

> [!IMPORTANT]
> **E2EE Architecture & Threat Model Boundary**:
> - **Primary Objective**: Provide robust **End-to-End Encryption (E2EE)** to prevent catastrophic server-side data leaks (database dumps, cloud infrastructure compromises, rogue backend admin access). In multi-tenant, multi-user SaaS architectures, all GDPR-protected and sensitive data is stored and relayed exclusively as ciphertext envelopes (`__encrypted: true`).
> - **Multi-User Role-Based Key Sharing**: Users with appropriate roles (defined in database permissions) can encrypt and decrypt shared tenant data. Roles may contain symmetric keys or wrapped/encrypted keys. Keys may exist in memory or be wrapped for secure transport across the network to client sessions.
> - **Asymmetric Sender Authenticity Boundary**: Hybrid asymmetric ciphers (`CRSAEncryptionProvider`, `CECDHEncryptionProvider`) provide **recipient confidentiality** (only the holder of the recipient private key can decrypt), but do **not** provide sender authenticity on their own—anyone possessing the recipient public key can encrypt envelopes. In multi-user multi-tenant architectures where write authenticity must be strictly enforced, pair asymmetric encryption with digital signatures (ECDSA/Ed25519) or symmetric tenant role keys (AES-GCM).
> - **Explicit Non-Goals (Client Endpoint Security)**: The encryption system does **not** protect against client-side compromise (OS-level trojans, hardware keyloggers, screen grabbers, or malicious browser extensions). Once data is legitimately decrypted in client DOM/memory for the authorized user to view, local endpoint security is the user's/device owner's responsibility.

> **Showcase Pages**:
> - **Overview & SSR**: `/providers/request/encryption`
> - **Symmetric**: `/providers/classes/CWebCryptoEncryptionProvider` (AES-GCM) · `/providers/classes/CWebCryptoAESCBCProvider` (AES-CBC) · `/providers/classes/CNodeCryptoEncryptionProvider` (Node Sync)
> - **Asymmetric / Hybrid**: `/providers/classes/CRSAEncryptionProvider` (RSA-OAEP) · `/providers/classes/CECDHEncryptionProvider` (ECDH)
> - **Key Management**: `/providers/classes/CKeyManager`
> - **Base & Contracts**: `/providers/classes/AEncryptionProvider` · `/providers/interfaces/IEncryptionProvider` · `/providers/interfaces/IProviderEncryptionOptions` · `/providers/interfaces/IKeyPair` · `/providers/interfaces/IKDFOptions` · `/providers/interfaces/IHKDFFromSecretOptions`

- **Available Providers**:
  - `CWebCryptoEncryptionProvider`: AES-GCM-256 with optional PBKDF2/HKDF key derivation. Built-in AEAD, 100% backward-compatible.
  - `CWebCryptoAESCBCProvider`: Authenticated AES-CBC-256 + HMAC-SHA-256 (Encrypt-then-MAC) for legacy system compatibility.
  - `CRSAEncryptionProvider`: Asymmetric RSA-OAEP-4096 + AES-GCM-256 hybrid cipher for arbitrary-sized single-recipient payloads.
  - `CECDHEncryptionProvider`: Forward-secure Elliptic Curve Diffie-Hellman (P-256/384/521) + HKDF + AES-GCM. Ephemeral key per encryption. Ideal for multi-user role sharing (e.g. Account Symmetric Key wrapping).
  - `CNodeCryptoEncryptionProvider`: Server-side synchronous AES-GCM via `node:crypto` (`encryptSync`/`decryptSync`). 100% binary-interoperable with `CWebCryptoEncryptionProvider`.
- **Provider Methods (`IEncryptionProvider` / `AEncryptionProvider`)**:
  - `encrypt(data: any, options?: IEncryptionContext): Promise<IEncryptedPayload | any>`: Encrypts data into an envelope or field-encrypted record (strictly idempotent; already-encrypted fields/envelopes are never double-encrypted). Attaches `kid` when specified or uses `activeKid`.
  - `decrypt(payload: any, options?: IEncryptionContext): Promise<any>`: Decrypts envelope back into original data, immediately zeroing plaintext byte buffers in memory. Dynamically routes decryption through `keys[envelope.kid]` or fallback keys, validating against `allowedKids`. Automatically leverages record-level DEK caching across multi-field records for up to 90% latency reduction.
  - `warmupKey(options?: IEncryptionContext): Promise<void>`: Pre-derives and caches CryptoKey / Buffer in memory. When a keyring (`keys`) is configured, resolves and warms up all keys concurrently via `Promise.all`. Supported on `CWebCrypto`, `CWebCryptoAESCBC`, and `CNodeCrypto` (`warmupKeySync` also available on Node).
  - `setKeyring(keys: Record<string, TKeyProvider | IKeyPair>, activeKid?: string): void`: Replaces or updates the active keyring dictionary and optionally sets the active outbound key identifier.
  - `getKeyring(): Record<string, TKeyProvider | IKeyPair>`: Returns the currently configured keyring dictionary.
  - `setActiveKid(kid: string): void`: Sets the active key identifier used for all outbound encryption.
  - `getActiveKid(): string | undefined`: Returns the currently active outbound key identifier.
  - `isEncrypted(payload: any): boolean`: Polymorphic check if given object is an encrypted envelope. Also available as static `AEncryptionProvider.isEncrypted(payload)`.
  - `clearKeys() / dispose()`: Wipes in-memory key caches, zeroes mutable Buffer bytes and keyring caches, and clears sensitive asymmetric keys upon logout/session end.
  - `resolveRawKey(keyProvider?: TKeyProvider)`: (Protected on `AEncryptionProvider`) Resolves key or async keyProvider callback. Supports `string`, `Uint8Array`, `ArrayBuffer`, and `CryptoKey` without byte corruption.
  - **PEM Import/Export (`CKeyManager` / `CRSA` / `CECDH`)**:
    - `importPublicKeyFromPEM(pem, ...)`: Imports SPKI PEM string to `CryptoKey`.
    - `importPrivateKeyFromPEM(pem, ...)`: Imports PKCS#8 PEM string to `CryptoKey`.
    - `exportPublicKeyToPEM(key)`: Exports `CryptoKey` to standard SPKI PEM string.
    - `exportPrivateKeyToPEM(key)`: Exports `CryptoKey` to standard PKCS#8 PEM string.
  - **Account Key Wrapping & Re-Wrapping (`CKeyManager`)**:
    - `wrapAccountKeyForUser(adek, userPublicKey): Promise<string>`: Wraps an ADEK for a user using RSA-OAEP.
    - `unwrapAccountKeyForUser(wrappedKeyBase64, userPrivateKey, unwrappedKeyAlgorithm?, extractable?): Promise<CryptoKey>`: Restores an unextractable AES-GCM ADEK from envelope using RSA-OAEP.
    - `rewrapAccountKeyForUser(wrappedKeyBase64, myPrivateKey, recipientPublicKey): Promise<string>`: Atomically re-wraps an ADEK envelope for a new recipient without exposing raw extractable keys to application memory, guaranteeing memory zeroization via `finally`.
  - **Digital Signatures & Access Grants (`CKeyManager` / `canonicalizeJson`)**:
    - `canonicalizeJson(value): string`: Serializes a JavaScript value to a deterministic, canonical JSON string conforming to RFC 8785 (JCS).
    - `generateSigningKeyPair(curve?, extractable?): Promise<IKeyPair>`: Generates an ECDSA P-256 signing key pair.
    - `getKeyFingerprint(publicKey): Promise<string>`: Generates a deterministic SHA-256 fingerprint for a public key formatted as `SHA256:<base64url>`.
    - `sign(data, privateKey): Promise<string>`: Signs arbitrary data or JSON objects using an ECDSA P-256 private key (objects automatically canonicalized via RFC 8785).
    - `verify(data, signature, publicKey): Promise<boolean>`: Verifies an ECDSA P-256 signature against original data or JSON object.
    - `signGrant(grant: IAccessGrant, granterPrivateKey, granterPublicKey?): Promise<ISignedGrant>`: Signs a structured access grant, embedding signature and granter key fingerprint.
    - `verifyGrant(signedGrant: ISignedGrant, granterPublicKey, options?): Promise<boolean>`: Verifies authenticity, integrity, and granter key fingerprint of an access grant, defeating key-substitution attacks.
  - **Domain-Separated Key Derivation (`CKeyManager.deriveAuthAndEncryptionKeys`)**:
    - `deriveAuthAndEncryptionKeys(password, salt?, options?): Promise<IDomainDerivedKeys>`: Hardened two-stage derivation pipeline. PBKDF2 stretches low-entropy user password and salt, then HKDF-Expand produces two cryptographically isolated keys (`authKey` for authentication challenges and `encryptionKey` for AES-GCM data encryption) using domain-separated context tags (`katlux-auth-key-v1` and `katlux-encryption-key-v1`). Full compromise of `authKey` reveals zero mathematical information about `encryptionKey`. Intermediate master secret buffers are immediately zeroized in memory.



- **Envelope Contract (`IEncryptedPayload`)**:
```ts
interface IEncryptedPayload {
  __encrypted: true
  ciphertext: string      // Base64 ciphertext (always present)
  alg: string             // 'AES-GCM' | 'AES-CBC-256+HMAC-SHA-256' | 'RSA-OAEP-4096+AES-GCM-256' | 'ECDH-P-256+AES-GCM-256'
  kid?: string            // Key identifier / version for key rotation tracking
  iv?: string             // Base64 IV
  salt?: string           // Base64 KDF salt
  kdf?: string            // 'PBKDF2' | 'HKDF'
  iter?: number           // PBKDF2 iteration count (default: 310,000, clamped [1,000, 600,000])
  tag?: string            // Explicit HMAC tag (AES-CBC)
  wrappedKey?: string     // Base64 RSA-wrapped AES key (RSA hybrid)
  sharedKey?: boolean     // Shared DEK marker for field-level encryption
  epk?: JsonWebKey        // Ephemeral public key (ECDH)
}
```

- **`IProviderEncryptionOptions`**:
```ts
interface IProviderEncryptionOptions {
  enabled?: boolean           // Master toggle (default: false)
  key?: TKeyProvider          // Single key or key provider (legacy/simple mode)
  keys?: Record<string, TKeyProvider | IKeyPair> // Built-in Keyring dictionary mapping kid to keys
  activeKid?: string          // Active key identifier from keys to use for outbound encryption
  kid?: string                // Key identifier / version (e.g. 'v1', 'tenant-a-key-2026')
  aad?: string | Uint8Array | ArrayBuffer | ((record: any, field: string) => string | Uint8Array | ArrayBuffer) // AEAD Additional Data or dynamic callback
  aadFields?: string[]        // Sibling record fields to deterministically bind into AAD (e.g. ['contact_id', 'version'])
  baseAad?: string            // Optional base prefix for AAD context binding
  decryptOnSSR?: boolean      // default: false. Prevents SSR decryption unless explicitly enabled with server secrets
  fields?: string[]           // Field-level encryption: only encrypt listed fields
  strict?: boolean            // Enforces strict decryption: unencrypted plaintext in `fields` triggers injection violation; defaults allowedAlgorithms to ['AES-GCM']
  allowedAlgorithms?: string[] // Whitelist of permitted cipher algorithms (e.g. ['AES-GCM'])
  allowedKids?: string[]      // Whitelist of permitted Key Identifiers (kid); defaults to Object.keys(keys)
  onDecryptError?: ((info: IDecryptErrorInfo) => any) | boolean | string // Per-field error hook, safe fallback marker, or true for '[⚠ Decryption Error]'
  searchIndex?: boolean       // Enables HMAC-SHA256 blind index and trigram search index on encrypted fields
  hmacKey?: TKeyProvider      // Optional dedicated HMAC key for search indexing (defaults to encryption key)
  algorithm?: 'AES-GCM' | string  // default: 'AES-GCM'
  customProvider?: IEncryptionProvider  // Custom cipher adapter (e.g. CRSA, CECDH, AES-CBC)
  kdf?: 'none' | 'pbkdf2' | 'hkdf'  // Key derivation strategy:
                              // - 'pbkdf2': Recommended for human passphrases/passwords (OWASP recommended rounds)
                              // - 'hkdf': For high-entropy IKM / subkey derivation (warns if used with string passwords)
                              // - 'none': When supplying pre-derived 256-bit raw keys, Buffers, or CryptoKeys
  kdfIterations?: number      // PBKDF2 rounds (default: 310,000 per OWASP, clamped [1,000, 600,000])
  kdfHash?: 'SHA-256' | 'SHA-512' // KDF hash algorithm
  kdfSalt?: string | Uint8Array | ArrayBuffer // Optional static salt (random salt in envelope if omitted)
  publicKey?: CryptoKey       // Optional public key for asymmetric encryption
  privateKey?: CryptoKey      // Optional private key for asymmetric decryption
  recipientPublicKey?: CryptoKey // Recipient public key for hybrid encryption
  recipientPrivateKey?: CryptoKey // Recipient private key for hybrid decryption
  curve?: 'P-256' | 'P-384' | 'P-521' // Curve for ECDH providers
  info?: string               // Optional context/info string for HKDF
}
```

- **Factory & Provider Creation**:
  - `createEncryptionProvider(options: IProviderEncryptionOptions): IEncryptionProvider`: Unified factory that instantiates and configures the appropriate cipher provider based on `options.algorithm` (`'AES-GCM'`, `'AES-CBC'`, `'RSA-OAEP'`, `'ECDH'`) or returns `options.customProvider`. Supports `IKeyPair` or individual keys, HKDF info, curve configuration, and KDF options.

- **Usage in DataProvider (Client & Server)**:
Supported uniformly across **all** client and server data providers:
- **Local (Non-API)**: `CFlatClientDataProvider`, `CTreeClientDataProvider` (via `AEncryptedClientProvider`)
- **API Client-Side**: `CAPIFlatClientDataProvider`, `CAPITreeClientDataProvider`
- **Server-Side**: `CAPIFlatServerDataProvider`, `CAPITreeServerDataProvider`

#### Local DataProvider Encryption Architecture
- **Eager Encryption**: `setData(rows)` encrypts designated `fields` immediately before storing in `allData`. Plaintext never persists in `allData`.
- **Non-blocking Ingestion**: `setDataChunked(rows, { chunkSize: 250, yieldStrategy: 'idle' })` yields between chunks to prevent main-thread freezing on large datasets.
- **Idempotent Ingestion**: Pre-encrypted envelopes (`__encrypted: true`, e.g. from IndexedDB or Web Workers) pass through untouched without double-encryption.
- **Lazy Page-Level Decryption**: `loadPageData()` slices `allData` and decrypts only the active page (`pageSize` rows) into `pageData`. Only visible rows are plaintext in memory.
- **Blind Index Search (`CSearchIndex`)**: When `searchIndex: true`, exact match (`==`, `!=`) and substring search (`in`) operate directly on encrypted fields via deterministic HMAC-SHA256 blind tokens and trigram sets without full dataset decryption.
- **Zero-Cost Path**: When `enabled` is false, `setData` runs 100% synchronously with zero microtask overhead.

```ts
import { CFlatClientDataProvider } from '@katlux/providers'

const customerProvider = new CFlatClientDataProvider({
  pageSize: 20,
  encryption: {
    enabled: true,
    key: 'secret-key-32-chars-long-12345!',
    kid: 'tenant-key-v1',
    fields: ['ssn', 'salary', 'creditCard'],
    searchIndex: true // Enables search/filter on encrypted fields via CSearchIndex
  }
})

// Eagerly encrypts sensitive fields; leaves id, role, department in plaintext
await customerProvider.setData(rawEmployees)

// Large dataset ingestion with progress reporting:
await customerProvider.setDataChunked(largeEmployees, {
  chunkSize: 500,
  onProgress: (p) => console.log(`Encryption progress: ${(p * 100).toFixed(0)}%`)
})

// Dynamically rotate key:
customerProvider.setEncryption({ enabled: true, key: newKey, kid: 'tenant-key-v2', fields: ['ssn', 'salary'] })

// Upon user logout / session termination:
customerProvider.clearEncryption() // Clears keys, zeroes memory, and disables encryption
```

- **Usage with RequestProvider**:
```ts
const rp = new RequestProvider()
rp.setEncryption({ enabled: true, key: 'my-secret-32-char-key!!!', kid: 'tenant-key-2026' })
// Outbound POST/PUT/PATCH bodies encrypted; encrypted responses auto-decrypted

// Upon user logout:
rp.clearEncryption() // Safely clears cached cipher instance, scoped WeakMap instances, and zeroes keys
```

#### Authenticated Additional Data (AAD) & Security Guarantees
In multi-tenant, field-encrypted, and SSR scenarios, Katlux cryptographic providers enforce strict, integration-tested security guarantees:
- **Field & Record Binding**: During value-level and field-level encryption, `AEncryptionProvider` and `CNodeCryptoEncryptionProvider` automatically bind:
  `aad:${baseAad}|record:${recordId}|field:${fieldName}`
  Where `recordId` is extracted from `record.id`, `record._id`, or `options.recordId`.
- **Transposition Tamper Resistance**: Moving or swapping an encrypted envelope from one database row to another, or from one column (`ssn`) to another (`phone`), causes AES-GCM tag verification to immediately fail with an authentication error.
- **Cache-at-Rest Full Envelope**: When caching responses where field-level encryption is active (`fields: [...]`), `RequestProvider` automatically wraps the entire object in a full envelope at rest. Neither targeted sensitive fields nor unlisted metadata fields appear as plaintext in raw storage across any client or server cache adapter.
- **Node GCM 16-Byte Tag Enforcement**: `CNodeCryptoEncryptionProvider` strictly validates a 16-byte (128-bit) authentication tag across all synchronous and asynchronous decryption paths (rejecting truncated 12, 8, or 4-byte tags).
- **Nonce Misuse Resistance**: Initialization Vectors (IVs) are freshly generated via cryptographically secure RNG per operation (12 bytes for GCM, 16 bytes for CBC) with proven uniqueness across sibling fields, batch arrays, and concurrent executions.
- **Deterministic Search Token Segregation**: `CSearchIndex` HMAC-SHA256 blind index tokens are deterministic for search matching and strictly segregated from non-deterministic ciphertext IVs.
- **Non-Extractable Tenant Keys**: `CKeyManager.generateAccountDataKey()` and `CKeyManager.unwrapAccountKeyForUser()` produce `CryptoKey` instances with `extractable: false` by default, safeguarding unwrapped symmetric tenant keys against exfiltration via developer tools or malicious extensions.
- **Atomic Key Re-Wrapping (`CKeyManager.rewrapAccountKeyForUser`)**: When sharing an Account Data Encryption Key (ADEK) between users, `CKeyManager.rewrapAccountKeyForUser(wrappedKey, myPrivateKey, recipientPublicKey)` atomically decrypts the raw key material and re-encrypts it with the recipient's RSA-OAEP public key without ever exposing the raw extractable symmetric key to caller application memory or leaving extractable CryptoKeys in memory. Immediate memory zeroization (`fill(0)`) is guaranteed across all paths.
- **SSR Confidentiality & Cache Auth Guard**: With `decryptOnSSR: false` (the secure zero-trust default), plaintext is never exposed in server memory or serialized HTML hydration payloads. Requests with `cookie` or `Authorization` headers automatically bypass shared server caches (`CApplicationCache`), preventing cross-user session cache poisoning.

#### Built-in Keyring & Multi-Key Rotation Architecture
- **Zero-Downtime Key Rotation**: Configuring `keys: { 'k2025': key1, 'k2026': key2 }` alongside `activeKid: 'k2026'` ensures all outbound writes are automatically tagged with `kid: 'k2026'` and encrypted with `key2`, while legacy records tagged with `k2025` decrypt seamlessly under `key1`.
- **Automatic Whitelisting & Untrusted `kid` Protection**: `allowedKids` automatically defaults to `Object.keys(keys)` when `keys` is provided. Incoming envelopes carrying an unknown or unregistered `kid` are immediately rejected with an unauthorized key security error (`Unauthorized key: kid '${payload.kid}' is not in allowedKids.`).
- **Concurrent Multi-Key Warmup**: Calling `warmupKey()` (or `warmupKeySync()` on Node) resolves and primes all cryptographic keys across the entire keyring concurrently using `Promise.all`, preventing runtime latency spikes or race conditions during rotation periods.
- **Dynamic Runtime Keyring Management**: Keyrings can be rotated dynamically at runtime using `provider.setKeyring(newKeys, newActiveKid)` or `provider.setActiveKid(newKid)` without recreating provider instances or dropping existing session caches.

