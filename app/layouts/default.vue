<template lang="pug">
KLayout.layout
	template(#header)
		KGrid.layout-header(justify="space-between" align="center")
			KGrid(align="center" gap="1.5rem")
				NuxtLink.brand-link(to="/")
					h1 TaskRecorder
				nav.header-nav
					KGrid(align="center" gap="0.5rem")
						NuxtLink.nav-link(to="/" :class="{ active: currentPath === '/' }") Tasks
						NuxtLink.nav-link(to="/about" :class="{ active: currentPath === '/about' }") About
			KGrid(align="center" gap="0.75rem")
				KButton(type="primary" @click="openGenerateModal") Generate
				KCombobox.preset-combobox(
					v-model="activePreset"
					v-model:isOptionsOpen="isPresetDropdownOpen"
					:dataProvider="presetDP"
					labelField="name"
					closeOnSelect
				)
	template(#main)
		.layout-content
			slot
		//- Record Generation Modal
		KModal(
			ref="generateModalRef"
			v-model="isGenerateModalOpen"
			:opened="isGenerateModalOpen"
			:closeModal="closeGenerateModal"
			:closeOnOutsideClick="true"
			@close="closeGenerateModal"
		)
			template(#header)
				h3 Generate Records
			template(#content)
				KGrid(direction="column" align="stretch" gap="1rem")
					p How many records would you like to generate?
					KSlider(
						v-model="recordCount"
						:min="10000"
						:max="5000000"
						:step="10000"
						:disabled="isGenerating"
						:label="`Record count: ${recordCount.toLocaleString()}`"
					)
					KCheckbox(
						v-model="dataencrypted"
						label="Data Encrypted"
						:disabled="isGenerating"
					)
					KGrid.encryption-settings(v-if="dataencrypted" direction="column" gap="0.8rem" align="stretch")
						label.form-label Encryption Type
						KCombobox(
							v-model="selectedEncryptionType"
							:dataProvider="encryptionTypeDP"
							labelField="name"
							closeOnSelect
							:disabled="isGenerating"
						)
						KTextbox(
							v-model="encryptionKey"
							label="Encryption Key"
							placeholder="Enter encryption key..."
							showClear
							:disabled="isGenerating"
						)
					KGrid(v-if="isGenerating" direction="column" gap="0.4rem" align="stretch" style="margin-top: 0.5rem; padding: 0.8rem; background: var(--color-bg-secondary, rgba(0,0,0,0.05)); border-radius: 8px;")
						KGrid(justify="space-between")
							span(style="font-size: 0.85rem; font-weight: 500;") {{ generationStatus || 'Generating in background (Web Worker)...' }}
							span(style="font-size: 0.85rem; font-weight: 600; color: var(--color-primary, #3b82f6);") {{ generationProgress }}%
						div(style="width: 100%; height: 6px; background: rgba(128,128,128,0.2); border-radius: 3px; overflow: hidden;")
							div(:style="{ width: generationProgress + '%', height: '100%', background: 'var(--color-primary, #3b82f6)', transition: 'width 0.15s ease' }")
			template(#footer)
				KGrid(justify="end" gap="0.5rem")
					KButton(:disabled="isGenerating" @click="closeGenerateModal") Cancel
					KButton(type="primary" :disabled="isGenerating" @click="handleAcceptGenerate") {{ isGenerating ? (generationProgress >= 100 ? (generationStatus || 'Finalizing...') : `Generating (${generationProgress}%)...`) : 'Accept' }}
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { CFlatClientDataProvider } from '@katlux/providers'
import { generateRecords, isGenerating, generationProgress, generationStatus } from '../composables/useTaskStore'

const route = typeof useRoute === 'function' ? useRoute() : { path: '/' }
const currentPath = computed(() => route?.path || '/')

const isPresetDropdownOpen = ref(false)
const isGenerateModalOpen = ref(false)
const generateModalRef = ref(null)
const recordCount = ref(100000)

const dataencrypted = ref(false)
const encryptionTypes = [
	{ name: 'AES-GCM (Web Crypto 256-bit)', value: 'AES-GCM' },
	{ name: 'AES-CBC (Web Crypto 256-bit + HMAC)', value: 'AES-CBC' },
	{ name: 'NODE-CRYPTO (Node.js AES-GCM)', value: 'NODE-CRYPTO' }
]
const encryptionTypeDP = new CFlatClientDataProvider({ SSR: true })
encryptionTypeDP.setData(encryptionTypes)
const selectedEncryptionType = ref(encryptionTypes[0])
const encryptionKey = ref('katlux-default-test-key-2026')

const openGenerateModal = () => {
	isGenerateModalOpen.value = true
	const el = generateModalRef.value?.$el || generateModalRef.value
	if (el && typeof el.showModal === 'function' && !el.open) {
		el.showModal()
	} else if (generateModalRef.value && typeof generateModalRef.value.openModal === 'function') {
		generateModalRef.value.openModal()
	}
}

const closeGenerateModal = () => {
	if (isGenerating.value) return
	isGenerateModalOpen.value = false
	const el = generateModalRef.value?.$el || generateModalRef.value
	if (el && typeof el.close === 'function' && el.open) {
		el.close()
	} else if (generateModalRef.value && typeof generateModalRef.value.closeModal === 'function') {
		generateModalRef.value.closeModal()
	}
}

const handleAcceptGenerate = async () => {
	const alg = selectedEncryptionType.value?.value || selectedEncryptionType.value?.name || selectedEncryptionType.value || 'AES-GCM'
	await generateRecords(recordCount.value, {
		dataencrypted: dataencrypted.value,
		algorithm: alg,
		key: encryptionKey.value || 'katlux-default-test-key-2026'
	})
	closeGenerateModal()
}

const appConfig = useAppConfig()
const presetList = appConfig.katluxToolkit.presetList

// Match initial item synchronously for SSR
const activePreset = ref(
  presetList.find(t => JSON.stringify(t.value) === JSON.stringify(appConfig.katluxToolkit.activePreset)) || presetList[0]
)
const nuxtApp = useNuxtApp()
const resolver = nuxtApp.$presetResolver

const presetDP = new CFlatClientDataProvider({
	SSR: true
})
presetDP.setData(presetList)

const presetCookie = useCookie('katlux-active-preset', {
	maxAge: 60 * 60 * 24 * 365,
	path: '/'
})

watch(activePreset, (newVal) => {
	if (newVal && typeof newVal === 'object') {
		const val = newVal.value
		if (JSON.stringify(appConfig.katluxToolkit.activePreset) !== JSON.stringify(val)) {
			appConfig.katluxToolkit.activePreset = val
			if (resolver && typeof resolver.setActivePreset === 'function') {
				resolver.setActivePreset(val)
			}
			presetCookie.value = typeof val === 'string' ? val : JSON.stringify(val)
			if (import.meta.client) {
				const attrVal = Array.isArray(val) ? val.join(' ') : String(val)
				document.documentElement.setAttribute('data-preset', attrVal)
			}
		}
	}
})
</script>

<style lang="scss">
.layout {
	min-height: 100vh;
}
.layout-header {
	padding: 0 var(--grid-gap, 1rem);
	height: var(--layout-header-height, 60px);
	border-bottom: 1px solid var(--border-color-light, rgba(0, 0, 0, 0.08));

	h1 {
		margin: 0;
		font-size: var(--font-size-xl, 1.5rem);
	}
}
.brand-link {
	text-decoration: none;
	color: inherit;
}
.header-nav {
	.nav-link {
		text-decoration: none;
		font-weight: 500;
		font-size: 0.95rem;
		padding: 0.35rem 0.75rem;
		border-radius: var(--border-radius-sm, 6px);
		color: var(--font-color-secondary, rgba(0, 0, 0, 0.6));
		transition: all 0.15s ease;

		&:hover {
			color: var(--color-primary, #3b82f6);
			background: rgba(59, 130, 246, 0.08);
		}

		&.active {
			color: var(--color-primary, #3b82f6);
			font-weight: 600;
			background: rgba(59, 130, 246, 0.1);
		}
	}
}
.layout-content {
	padding: var(--grid-gap, 1rem);
}
.preset-combobox {
	width: 200px;
	min-width: 200px;
	flex: 0 0 auto !important;
}
.encryption-settings {
	padding: 0.85rem;
	border: 1px solid var(--border-color, rgba(0, 0, 0, 0.12));
	border-radius: var(--border-radius-md, 8px);
	background: var(--surface-secondary, rgba(0, 0, 0, 0.02));
}
</style>
