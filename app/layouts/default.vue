<template lang="pug">
KLayout.layout
	template(#header)
		KGrid.layout-header(justify="space-between" align="center")
			h1 TaskRecorder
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
</template>

<script setup>
import { ref, watch } from 'vue'
import { CFlatClientDataProvider } from '@katlux/providers'

const isPresetDropdownOpen = ref(false)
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
.layout-content {
	padding: var(--grid-gap, 1rem);
}
.preset-combobox {
	width: 200px;
	min-width: 200px;
	flex: 0 0 auto !important;
}
</style>
