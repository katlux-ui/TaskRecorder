<template lang="pug">
.KPanel(:class="[`type-${type}`]")
	KGrid(direction="column" align="stretch" :no-gap="noGap" wrap="nowrap").full-height
		.KPanel--header(v-if="$slots.header || title")
			slot(name="header") {{ title }}
		.KPanel--content(:class="{'flex-content': flexContent, 'scrollable': scrollable}")
			slot
		.KPanel--footer(v-if="$slots.footer")
			slot(name="footer")
</template>

<script lang="ts" setup>
withDefaults(defineProps<{
	noGap?: boolean
	flexContent?: boolean
	scrollable?: boolean
	type?: 'default' | 'primary' | 'danger' | 'success' | 'warning' | 'info'
	title?: string
}>(), {
	scrollable: false,
	noGap: true,
	flexContent: false,
	type: 'default'
})
</script>

<style lang="scss" scoped>
.KPanel {
	--panel-accent: #06b6d4;

	position: relative;
	border-radius: var(--border-radius-lg);
	border: 1px solid rgba(6, 182, 212, 0.25);
	box-shadow:
		0 8px 32px rgba(0, 0, 0, 0.5),
		0 0 0 1px rgba(6, 182, 212, 0.04),
		inset 0 1px 0 rgba(255, 255, 255, 0.04);
	background: rgba(13, 17, 23, 0.82);
	backdrop-filter: blur(14px);
	-webkit-backdrop-filter: blur(14px);
	width: 100%;
	min-width: 0;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	transition:
		border-color 0.25s ease,
		box-shadow 0.25s ease;
	box-sizing: border-box;

	&::after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 1px;
		background: linear-gradient(90deg,
			transparent 0%,
			rgba(6, 182, 212, 0.5) 30%,
			rgba(139, 92, 246, 0.4) 70%,
			transparent 100%
		);
		pointer-events: none;
	}

	&:hover {
		border-color: rgba(6, 182, 212, 0.5);
		box-shadow:
			0 12px 48px rgba(0, 0, 0, 0.6),
			0 0 20px rgba(6, 182, 212, 0.1),
			inset 0 1px 0 rgba(255, 255, 255, 0.06);
	}

	/* ── Type variants ── */
	&.type-primary   { --panel-accent: #06b6d4; }
	&.type-success   { --panel-accent: #10b981; }
	&.type-warning   { --panel-accent: #f59e0b; }
	&.type-danger    { --panel-accent: #ef4444; }
	&.type-info      { --panel-accent: #8b5cf6; }

	.full-height {
		height: 100%;
		min-height: 0;
	}

	&--header {
		padding: 0.9rem 1.2rem;
		background: linear-gradient(90deg,
			rgba(6, 182, 212, 0.12) 0%,
			rgba(139, 92, 246, 0.06) 60%,
			transparent 100%
		);
		border-bottom: 1px solid rgba(6, 182, 212, 0.15);
		font-family: var(--font-family);
		font-weight: 700;
		font-size: 0.8rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #22d3ee;
		display: flex;
		align-items: center;
	}

	&--content {
		padding: 1.1rem 1.2rem;
		flex: 1;
		min-height: 0;
		color: var(--font-color-primary, #e2e8f0);

		&.scrollable { overflow-y: auto; }
		&.flex-content { display: flex; flex-direction: column; }
	}

	&--footer {
		padding: 0.75rem 1.2rem;
		background: rgba(6, 182, 212, 0.04);
		border-top: 1px solid rgba(6, 182, 212, 0.12);
	}
}
</style>
