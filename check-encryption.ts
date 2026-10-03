import { CFlatClientDataProvider } from '@katlux/providers'

async function runTest() {
    console.log("--- Katlux Provider Encryption Memory Check ---")
    const provider = new CFlatClientDataProvider({ pageSize: 10 })
    
    // Enable encryption
    provider.setEncryption({
        enabled: true,
        algorithm: 'AES-GCM',
        key: 'katlux-test-key-32-bytes-long!!!',
        kid: 'test-v1',
        fields: ['description', 'secret']
    })

    const rawData = [
        { id: 1, name: 'Task 1', description: 'This is a secret description', secret: 'My secret string' },
        { id: 2, name: 'Task 2', description: 'Another secret', secret: 'Shhh' }
    ]

    console.log("Ingesting data:", rawData)
    await provider.setData(rawData)

    // Load first page
    await provider.loadPageData()

    console.log("\n--- IN MEMORY STATE (provider.allData) ---")
    console.log("The allData array stores the entire dataset in memory.")
    console.log(JSON.stringify(provider.allData, null, 2))

    console.log("\n--- PAGE DATA (provider.pageData) ---")
    console.log("The pageData array is lazily decrypted for the visible page.")
    console.log(JSON.stringify(provider.pageData, null, 2))

    const isEncryptedInMemory = 
        provider.allData[0].description !== 'This is a secret description' &&
        provider.allData[0].description.__encrypted === true

    const isDecryptedOnPage = 
        provider.pageData[0].description === 'This is a secret description'

    console.log(`\nVerification:`)
    console.log(`- allData encrypted in memory: ${isEncryptedInMemory ? 'PASSED' : 'FAILED'}`)
    console.log(`- pageData decrypted on read: ${isDecryptedOnPage ? 'PASSED' : 'FAILED'}`)
}

runTest().catch(console.error)
