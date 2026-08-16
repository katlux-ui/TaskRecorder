<template lang="pug">
KGrid.layout(direction="column" align="stretch")
	KPanel
		template(#header)
			KGrid(justify="space-between" align="center")
				h1 TaskRecorder
				KGrid(no-gap align="center" gap="10px")
					KCombobox.preset-combobox(v-model="activePreset" :dataProvider="presetDP" labelField="name" closeOnSelect)
					KButton(type="primary" size="small") Dashboard
					KButton(type="light" size="small") Settings
		main
			slot
</template>

<script setup>
import { CFlatClientDataProvider } from '@katlux/providers'

const appConfig = useAppConfig()
const presetList = appConfig.katluxToolkit.presetList

const activePreset = ref(
	presetList.find(t => JSON.stringify(t.value) === JSON.stringify(appConfig.katluxToolkit.activePreset)) || presetList[0]
)

const presetDP = new CFlatClientDataProvider()
presetDP.setData(presetList)

const nuxtApp = useNuxtApp()
const resolver = nuxtApp.$presetResolver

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
				document.documentElement.setAttribute('data-template', attrVal)
				document.documentElement.setAttribute('data-preset', attrVal)
			}
		}
	}
})
</script>

<style lang="scss">
.layout {
	margin: var(--grid-gap);
}
.preset-combobox {
	width: 200px;
	min-width: 200px;
	flex: 0 0 auto !important;
}
</style>
