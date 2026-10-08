export interface GenerateWorkerMessage {
  count: number
  dataencrypted?: boolean
  algorithm?: string
  key?: string
  pool?: any[]
  chunkSize?: number
}

self.onmessage = async (e: MessageEvent<GenerateWorkerMessage>) => {
  const { count, dataencrypted, algorithm, key, pool } = e.data
  const types = ['success', 'warning', 'error', 'info']
  const titles = [
    'Review project spec',
    'Meeting with team',
    'Deploy update',
    'System backup',
    'Code review',
    'Database maintenance',
    'Client sync',
    'Bug triage'
  ]

  const chunkSize = e.data.chunkSize || 50000
  const shouldGenerateRaw = Boolean(dataencrypted && count <= 50000)
  let currentChunk: any[] = []
  let currentRawChunk: any[] | null = shouldGenerateRaw ? [] : null

  for (let i = 0; i < count; i++) {
    const month = Math.floor(Math.random() * 12) + 1
    const day = Math.floor(Math.random() * 28) + 1
    const monthStr = month < 10 ? '0' + month : '' + month
    const dayStr = day < 10 ? '0' + day : '' + day
    const dateStr = `2026-${monthStr}-${dayStr}`

    if (dataencrypted && pool && pool.length > 0) {
      const item = pool[i % pool.length]
      const event = {
        id: i + 1,
        date: { startDate: dateStr, endDate: dateStr },
        startDate: dateStr,
        day: dateStr,
        type: types[i % types.length],
        label: `${titles[i % titles.length]} #${i + 1}`,
        rawDescription: item.rawText,
        _decryptedText: item.rawText,
        encryptedPayload: item.envelope,
        ciphertext: item.envelope?.ciphertext || item.ciphertext,
        isEncrypted: true,
        encryptionAlg: algorithm || 'AES-GCM',
        encryptionKey: key || 'katlux-default-test-key-2026'
      }
      currentChunk.push(event)
      if (currentRawChunk) {
        currentRawChunk.push({
          ...event,
          description: event.ciphertext
        })
      }
    } else {
      currentChunk.push({
        id: i + 1,
        date: { startDate: dateStr, endDate: dateStr },
        startDate: dateStr,
        day: dateStr,
        type: types[i % types.length],
        label: `${titles[i % titles.length]} #${i + 1}`,
        description: `Automatically generated event #${i + 1} for ${dateStr}`
      })
    }

    if (currentChunk.length >= chunkSize || i === count - 1) {
      self.postMessage({
        type: 'chunk',
        chunk: currentChunk,
        rawChunk: currentRawChunk,
        progress: Math.round(((i + 1) / count) * 100)
      })
      currentChunk = []
      if (currentRawChunk) {
        currentRawChunk = []
      }
    }
  }

  self.postMessage({
    type: 'complete'
  })
}

