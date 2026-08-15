// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	srcDir: 'app',
	compatibilityDate: '2025-07-15',
	devtools: { enabled: true },
	modules: [
		'@katlux/toolkit',
		'@katlux/block-charts',
		'@katlux/block-ecommerce'
	],
	experimental: {
		appManifest: false
	},
	build: {
		transpile: ['@katlux/providers']
	},
	katluxToolkit: {
		preset: 'modern'
	},
	watchers: {
		chokidar: {
			ignored: [
				'**/node_modules/**',
				'**/.nuxt/**',
				'**/.output/**',
				'**/dist/**',
				'**/.git/**',
				'**/tmp/**',
				'**/.firebase/**'
			],
			usePolling: true,
			interval: 1000
		}
	}
})
