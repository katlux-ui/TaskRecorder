<template lang="pug">
NuxtLayout
	KGrid.about-container(direction="column" gap="2rem")
		//- Hero Section
		KPanel.hero-panel
			KGrid.hero-content(direction="column" gap="1.25rem" align="center")
				.hero-badge-container
					span.hero-badge 🚀 Katlux UI Demonstration
				h1.hero-title About TaskRecorder
				p.hero-description
					| This application is generated to test and demonstrate capabilities of Katlux on 
					a.brand-link(href="https://katlux.dev" target="_blank" rel="noopener noreferrer") katlux.dev
					|  and share repo link as well.

				KGrid.hero-actions(gap="1rem" wrap justify="center" align="center")
					a.btn-link.btn-primary(href="https://katlux.dev" target="_blank" rel="noopener noreferrer")
						span.btn-icon 🌐
						span Katlux Website
					a.btn-link.btn-secondary(href="https://github.com/katlux-ui/TaskRecorder" target="_blank" rel="noopener noreferrer")
						span.btn-icon 🐙
						span GitHub Repository
					NuxtLink.btn-link.btn-outline(to="/")
						span.btn-icon 📋
						span Tasks Dashboard

		//- Key Capabilities Grid
		KGrid(direction="column" gap="1rem")
			h2.section-heading Capabilities & Features Demonstrated
			p.section-subheading Real-world enterprise capabilities implemented and stress-tested in this project:

			KGrid.features-grid(gap="1.25rem" )
				KGrid(align="stretch")
					KPanel.feature-card(title="⚡ High-Scale Virtualization")
						p Smooth virtualization and headless data management tested with up to <strong>5,000,000 tasks</strong> using <code>@katlux/providers</code> and <code>CFlatClientDataProvider</code>.

					KPanel.feature-card(title="📊 Interactive KGantt Schedule")
						p Hierarchical resource timeline with dynamic person scaling, hourly snapping, drag-and-drop rescheduling, duration resizing, and conflict resolution.

					KPanel.feature-card(title="📅 Multi-Day KCalendar")
						p Monthly task calendar with recurring events, defined days, interval indicators, and interactive date-click modals.
				KGrid(align="stretch" flexChild)
					KPanel.feature-card(title="🔒 Client-Side Cryptography")
						p End-to-end hardware-accelerated encryption (AES-GCM, AES-CBC, Node.js Crypto) with zero UI freezing and raw ciphertext inspection.

					KPanel.feature-card(title="🧵 Web Worker Offloading")
						p Multi-threaded record generation offloaded to background Web Workers, keeping the UI at 60 FPS even during massive data synthesis.

					KPanel.feature-card(title="🎨 Multi-Preset Theming System")
						p Runtime dynamic theme switching across custom Cyber Brand, Dark, Modern, and Default presets with instantaneous token cascade.

		//- Project Information Card
		KPanel.info-panel(title="Repository & Resources")
			KGrid(direction="column" gap="1rem")
				p You can find the complete source code, test suites (Unit, E2E, Cucumber BDD), and configurations in the public repository:
				KGrid.links-list(direction="column" gap="0.75rem")
					.link-item
						span.link-label Official Website:
						a.resource-link(href="https://katlux.dev" target="_blank" rel="noopener noreferrer") https://katlux.dev
					.link-item
						span.link-label GitHub Repository:
						a.resource-link(href="https://github.com/katlux-ui/TaskRecorder" target="_blank" rel="noopener noreferrer") https://github.com/katlux-ui/TaskRecorder
					.link-item
						span.link-label Core Dependencies:
						span.dep-tags
							code @katlux/toolkit
							code @katlux/providers
							code @katlux/preset-modern
							code @katlux/preset-dark
</template>

<script setup>
if (typeof useHead === 'function') {
	useHead({
		title: 'About - TaskRecorder | Katlux UI Demonstration',
		meta: [
			{
				name: 'description',
				content: 'This application is generated to test and demonstrate capabilities of Katlux on katlux.dev and share repo link as well.'
			}
		]
	})
}
</script>

<style scoped>

</style>
