import path from 'node:path'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	srcDir: 'app',
	compatibilityDate: '2025-07-15',
	devtools: { enabled: true },
	modules: [
		'@katlux/toolkit',
		'@katlux/preset-modern',
		'@katlux/preset-dark',
		'@katlux/block-charts',
		'@katlux/block-ecommerce'
	],
	build: {
		transpile: ['@katlux/providers']
	},
	vite: {
		define: {
			global: 'globalThis'
		},
		resolve: {
			alias: {
				'node:crypto': path.resolve(__dirname, 'app/polyfills/node-crypto.ts'),
				crypto: path.resolve(__dirname, 'app/polyfills/node-crypto.ts'),
				'node:buffer': 'buffer',
				buffer: 'buffer'
			}
		}
	}
})

