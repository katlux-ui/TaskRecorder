/**
 * Browser demo polyfill for a subset of `node:crypto` backed by `node-forge`
 * and Web Crypto. Intended for demonstrating `@katlux/providers` NODE-CRYPTO
 * mode in the browser—not an audited replacement for native Node.js `crypto`.
 */
import { Buffer } from 'buffer'
import forge from 'node-forge'

// Ensure Buffer is globally accessible across browser environments
if (typeof globalThis !== 'undefined' && !(globalThis as any).Buffer) {
  ;(globalThis as any).Buffer = Buffer
}
if (typeof window !== 'undefined' && !(window as any).Buffer) {
  ;(window as any).Buffer = Buffer
}

export const randomBytes = (size: number, cb?: (err: Error | null, buf?: Buffer) => void): Buffer => {
  const buf = Buffer.alloc(size)
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf)
  } else {
    const bytes = forge.random.getBytesSync(size)
    buf.write(bytes, 'binary')
  }
  if (typeof cb === 'function') {
    cb(null, buf)
  }
  return buf
}

export const createHash = (algorithm: string) => {
  const alg = algorithm.toLowerCase().replace('-', '')
  const md = (forge.md as any)[alg]?.create() || forge.md.sha256.create()

  return {
    update(data: any, encoding?: string) {
      if (typeof data === 'string') {
        md.update(Buffer.from(data, (encoding || 'utf8') as BufferEncoding).toString('binary'))
      } else {
        md.update(Buffer.from(data).toString('binary'))
      }
      return this
    },
    digest(encoding?: string) {
      const bytes = md.digest().getBytes()
      const buf = Buffer.from(bytes, 'binary')
      return encoding ? buf.toString(encoding as BufferEncoding) : buf
    }
  }
}

export const pbkdf2 = (
  passphrase: any,
  saltBuf: any,
  iterations: number,
  keylen: number,
  digest: string,
  callback: (err: Error | null, derivedKey?: Buffer) => void
) => {
  const hashName = digest.toUpperCase().includes('512')
    ? 'SHA-512'
    : digest.toUpperCase().includes('384')
    ? 'SHA-384'
    : 'SHA-256'

  // Attempt Web Crypto API for hardware-accelerated PBKDF2
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const enc = new TextEncoder()
    const passBytes = typeof passphrase === 'string' ? enc.encode(passphrase) : Buffer.from(passphrase)
    const saltBytes = Buffer.isBuffer(saltBuf) ? new Uint8Array(saltBuf) : saltBuf

    globalThis.crypto.subtle
      .importKey('raw', passBytes, { name: 'PBKDF2' }, false, ['deriveBits'])
      .then((keyMaterial) =>
        globalThis.crypto.subtle.deriveBits(
          {
            name: 'PBKDF2',
            salt: saltBytes,
            iterations: Math.min(Math.max(iterations, 1000), 600000),
            hash: hashName
          },
          keyMaterial,
          keylen * 8
        )
      )
      .then((bits) => {
        callback(null, Buffer.from(bits))
      })
      .catch(() => {
        // Fallback to pure JS node-forge
        try {
          const derived = pbkdf2Sync(passphrase, saltBuf, iterations, keylen, digest)
          callback(null, derived)
        } catch (err: any) {
          callback(err)
        }
      })
    return
  }

  // Pure JS fallback
  try {
    const derived = pbkdf2Sync(passphrase, saltBuf, iterations, keylen, digest)
    callback(null, derived)
  } catch (err: any) {
    callback(err)
  }
}

export const pbkdf2Sync = (
  passphrase: any,
  saltBuf: any,
  iterations: number,
  keylen: number,
  digest: string
): Buffer => {
  const p = typeof passphrase === 'string' ? passphrase : Buffer.from(passphrase).toString('binary')
  const s = Buffer.from(saltBuf).toString('binary')
  const alg = digest.toLowerCase().replace('-', '')
  const md = (forge.md as any)[alg]?.create() || forge.md.sha256.create()
  const derived = forge.pkcs5.pbkdf2(p, s, iterations, keylen, md)
  return Buffer.from(derived, 'binary')
}

export const hkdf = (
  digest: string,
  passphrase: any,
  saltBuf: any,
  info: any,
  keylen: number,
  callback: (err: Error | null, derivedKey?: Buffer) => void
) => {
  const hashName = digest.toUpperCase().includes('512')
    ? 'SHA-512'
    : digest.toUpperCase().includes('384')
    ? 'SHA-384'
    : 'SHA-256'

  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const enc = new TextEncoder()
    const passBytes = typeof passphrase === 'string' ? enc.encode(passphrase) : Buffer.from(passphrase)
    const saltBytes = Buffer.from(saltBuf)
    const infoBytes = Buffer.from(info)

    globalThis.crypto.subtle
      .importKey('raw', passBytes, { name: 'HKDF' }, false, ['deriveBits'])
      .then((keyMaterial) =>
        globalThis.crypto.subtle.deriveBits(
          {
            name: 'HKDF',
            hash: hashName,
            salt: saltBytes,
            info: infoBytes
          },
          keyMaterial,
          keylen * 8
        )
      )
      .then((bits) => {
        callback(null, Buffer.from(bits))
      })
      .catch((err) => callback(err))
    return
  }

  try {
    const derived = hkdfSync(digest, passphrase, saltBuf, info, keylen)
    callback(null, derived)
  } catch (err: any) {
    callback(err)
  }
}

export const hkdfSync = (
  digest: string,
  passphrase: any,
  saltBuf: any,
  info: any,
  keylen: number
): Buffer => {
  const alg = digest.toLowerCase().replace('-', '')
  const p = Buffer.from(passphrase).toString('binary')
  const s = Buffer.from(saltBuf).toString('binary')
  const inf = Buffer.from(info).toString('binary')

  // HKDF-Extract: PRK = HMAC-Hash(salt, IKM)
  const hmacExtract = forge.hmac.create()
  hmacExtract.start((forge.md as any)[alg]?.create() || forge.md.sha256.create(), s)
  hmacExtract.update(p)
  const prk = hmacExtract.digest().getBytes()

  // HKDF-Expand: OKM = HMAC-Hash(PRK, info || 0x01)
  const hmacExpand = forge.hmac.create()
  hmacExpand.start((forge.md as any)[alg]?.create() || forge.md.sha256.create(), prk)
  hmacExpand.update(inf + String.fromCharCode(1))
  const okm = hmacExpand.digest().getBytes()

  return Buffer.from(okm.slice(0, keylen), 'binary')
}

export const createCipheriv = (algorithm: string, key: Buffer | Uint8Array, iv: Buffer | Uint8Array) => {
  const cipher = forge.cipher.createCipher('AES-GCM', forge.util.createBuffer(Buffer.from(key).toString('binary')))
  let aadData = ''
  let inputData = ''

  return {
    setAAD(aad: Buffer | Uint8Array) {
      aadData = Buffer.from(aad).toString('binary')
    },
    update(data: any, encoding?: string) {
      if (typeof data === 'string') {
        inputData += Buffer.from(data, (encoding || 'utf8') as BufferEncoding).toString('binary')
      } else {
        inputData += Buffer.from(data).toString('binary')
      }
      return Buffer.alloc(0)
    },
    final() {
      cipher.start({
        iv: Buffer.from(iv).toString('binary'),
        additionalData: aadData || undefined,
        tagLength: 128
      })
      cipher.update(forge.util.createBuffer(inputData))
      cipher.finish()
      return Buffer.from(cipher.output.getBytes(), 'binary')
    },
    getAuthTag() {
      return Buffer.from(cipher.mode.tag.getBytes(), 'binary')
    }
  }
}

export const createDecipheriv = (
  algorithm: string,
  key: Buffer | Uint8Array,
  iv: Buffer | Uint8Array,
  _options?: any
) => {
  const decipher = forge.cipher.createDecipher('AES-GCM', forge.util.createBuffer(Buffer.from(key).toString('binary')))
  let authTag = ''
  let aadData = ''
  let inputData = ''

  return {
    setAuthTag(tag: Buffer | Uint8Array) {
      authTag = Buffer.from(tag).toString('binary')
    },
    setAAD(aad: Buffer | Uint8Array) {
      aadData = Buffer.from(aad).toString('binary')
    },
    update(data: any) {
      inputData += Buffer.from(data).toString('binary')
      return Buffer.alloc(0)
    },
    final() {
      decipher.start({
        iv: Buffer.from(iv).toString('binary'),
        tag: authTag ? forge.util.createBuffer(authTag) : undefined,
        additionalData: aadData || undefined,
        tagLength: 128
      })
      decipher.update(forge.util.createBuffer(inputData))
      const pass = decipher.finish()
      if (!pass) {
        throw new Error('[CNodeCryptoEncryptionProvider Polyfill] Authentication tag verification failed')
      }
      return Buffer.from(decipher.output.getBytes(), 'binary')
    }
  }
}

export const webcrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined
export const constants = {}

const cryptoPolyfill = {
  randomBytes,
  createHash,
  pbkdf2,
  pbkdf2Sync,
  hkdf,
  hkdfSync,
  createCipheriv,
  createDecipheriv,
  webcrypto,
  constants
}

export default cryptoPolyfill
