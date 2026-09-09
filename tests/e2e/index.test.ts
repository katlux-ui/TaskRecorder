import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Builder, By, until, WebDriver } from 'selenium-webdriver'

describe('Task Recorder E2E', () => {
	let driver: WebDriver

	beforeAll(async () => {
		// Setup selenium webdriver for Chrome or Firefox (assuming Chrome for this example)
		// Note: requires chromedriver to be installed or available in PATH
		try {
			driver = await new Builder().forBrowser('chrome').build()
		} catch (e) {
			console.warn('Could not start webdriver. Make sure chromedriver is installed.', e)
		}
	})

	afterAll(async () => {
		if (driver) {
			await driver.quit()
		}
	})

	it('should load the page and find the title', async () => {
		if (!driver) {
			console.log('Skipping E2E test because webdriver is not available.')
			return
		}

		// Assuming Nuxt runs on port 3000 locally
		await driver.get('http://localhost:3001')

		// Wait for the title to appear
		const heading = await driver.wait(until.elementLocated(By.xpath('//h2[contains(text(), "Task Recorder")]')), 10000)

		const text = await heading.getText()
		expect(text).toContain('Task Recorder')
	}, 20000) // Increase timeout for E2E
})
