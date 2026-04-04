<template lang="pug">
KGrid.layout(direction="column" align="stretch")
	KPanel
		template(#header)
			KGrid(justify="space-between" align="center")
				h1 Katlux Demo App
				KGrid(no-gap)
					KButton(type="primary" size="small") Dashboard
					KButton(type="light" size="small") Settings
		main
			slot
</template>

<script setup>
</script>

<style lang="scss">
.layout {
	margin: var(--grid-gap);
}
</style>
