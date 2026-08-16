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
	}
})
