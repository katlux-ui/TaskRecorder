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

  const teamKeys = ['devops', 'developers', 'qa', 'db admins']
  const teamNames: Record<string, string> = {
    'devops': 'DevOps',
    'developers': 'Developers',
    'qa': 'QA',
    'db admins': 'DB Admins'
  }
  const teamColors: Record<string, string> = {
    'devops': 'var(--color-primary, #3b82f6)',
    'developers': 'var(--color-success, #10b981)',
    'qa': 'var(--color-warning, #f59e0b)',
    'db admins': 'var(--color-danger, #ef4444)'
  }

  const peopleCount = Math.min(100, Math.max(8, Math.round(Math.sqrt(count) * 1.5)))
  const firstNames = ['Alex', 'Sarah', 'David', 'Elena', 'Lucas', 'Maya', 'Liam', 'Priya', 'Carlos', 'Zoe', 'Marcus', 'Emma', 'Oliver', 'Sophia', 'Noah', 'Ava']
  const lastNames = ['Rivera', 'Chen', 'Kim', 'Rostova', 'Silva', 'Patel', "O'Connor", 'Sharma', 'Gomez', 'Miller', 'Vance', 'Watson']

  const people: { id: string; name: string; resourceType: string; parentId: string }[] = []
  for (let p = 0; p < peopleCount; p++) {
    const res = teamKeys[p % teamKeys.length]
    const fn = firstNames[(p * 3 + 7) % firstNames.length]
    const ln = lastNames[(p * 5 + 11) % lastNames.length]
    people.push({
      id: `person-${res.replace(' ', '-')}-${p + 1}`,
      name: `${fn} ${ln}`,
      resourceType: res,
      parentId: res
    })
  }

  const chunkSize = e.data.chunkSize || 50000
  const shouldGenerateRaw = Boolean(dataencrypted && count <= 50000)
  let currentChunk: any[] = []
  let currentRawChunk: any[] | null = shouldGenerateRaw ? [] : null

  const personNextMs = new Array(people.length)
  for (let p = 0; p < people.length; p++) {
    const person = people[p]
    if (person.id === 'person-dev-1') {
      personNextMs[p] = new Date(2026, 1, 6).getTime()
    } else {
      const staggerDay = 2 + (p % 25)
      personNextMs[p] = new Date(2026, 0, staggerDay).getTime()
    }
  }

  for (let i = 0; i < count; i++) {
    const pIdx = i % people.length
    const assignedPerson = people[pIdx]
    const resource = assignedPerson.resourceType
    const resourceName = teamNames[resource]
    const color = teamColors[resource]
    const personId = assignedPerson.id
    const personName = assignedPerson.name

    const durationDays = (i % 30) + 1
    const startMs = personNextMs[pIdx]
    const endMs = startMs + durationDays * 86400000

    const gapDays = (i % 3)
    personNextMs[pIdx] = endMs + (1 + gapDays) * 86400000

    const startD = new Date(startMs)
    const endD = new Date(endMs)
    const startMonth = startD.getMonth() + 1
    const startDay = startD.getDate()
    const startMonthStr = startMonth < 10 ? '0' + startMonth : '' + startMonth
    const startDayStr = startDay < 10 ? '0' + startDay : '' + startDay
    const dateStr = `${startD.getFullYear()}-${startMonthStr}-${startDayStr}`

    const endMonth = endD.getMonth() + 1
    const endDay = endD.getDate()
    const endMonthStr = endMonth < 10 ? '0' + endMonth : '' + endMonth
    const endDayStr = endDay < 10 ? '0' + endDay : '' + endDay
    const endDateStr = `${endD.getFullYear()}-${endMonthStr}-${endDayStr}`

    if (dataencrypted && pool && pool.length > 0) {
      const item = pool[i % pool.length]
      const event = {
        id: i + 1,
        date: { startDate: dateStr, endDate: endDateStr },
        startDate: dateStr,
        endDate: endDateStr,
        duration: durationDays,
        resource,
        resourceName,
        personId,
        personName,
        color,
        day: dateStr,
        type: types[i % types.length],
        label: `${titles[i % titles.length]} #${i + 1}`,
        description: item.envelope,
        ciphertext: item.envelope?.ciphertext || item.ciphertext,
        encryptedPayload: item.envelope,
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
        date: { startDate: dateStr, endDate: endDateStr },
        startDate: dateStr,
        endDate: endDateStr,
        duration: durationDays,
        resource,
        resourceName,
        personId,
        personName,
        color,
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

