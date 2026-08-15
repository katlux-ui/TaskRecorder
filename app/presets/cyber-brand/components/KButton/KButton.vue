<template lang="pug">
NuxtLink.KButton(v-if="isLink" :to="href" @click.prevent="onClick" :class="buttonClasses")
	span.button-icon(v-if="$slots.icon")
		slot(name="icon")
	span.button-text(v-if="$slots.default")
		slot
	span.loading(v-if="loading")
button.KButton(v-else @click="onClick" :class="buttonClasses" :disabled="isDisabled")
	span.button-icon(v-if="$slots.icon")
		slot(name="icon")
	span.button-text(v-if="$slots.default")
		slot
	span.loading(v-if="loading")
</template>

<script lang="ts" setup>
defineProps<{
	isLink: boolean
	isDisabled: boolean
	buttonClasses: any
	onClick: (e: MouseEvent) => void
	href?: string
	loading?: boolean
}>()
</script>

<style lang="scss" scoped>
.KButton {
	position: relative;
	border-radius: var(--border-radius-md);
	font-family: var(--font-family);
	font-weight: 600;
	font-size: var(--button-font-size-md, 0.85rem);
	letter-spacing: 0.03em;
	cursor: pointer;
	transition:
		transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
		box-shadow 0.2s ease,
		background 0.2s ease,
		border-color 0.2s ease;
	display: inline-flex;
	gap: 7px;
	align-items: center;
	justify-content: center;
	text-decoration: none;
	border: 1px solid transparent;
	white-space: nowrap;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		opacity: 0;
		transition: opacity 0.2s ease;
		background: rgba(255, 255, 255, 0.08);
		pointer-events: none;
	}

	&:hover::before { opacity: 1; }

	&:disabled {
		opacity: 0.4;
		cursor: not-allowed;
		pointer-events: none;
		filter: saturate(0.6);
	}

	/* ── Primary ── */
	&.primary {
		background: var(--button-bg-primary);
		border-color: transparent;
		color: #ffffff;
		box-shadow:
			0 0 0 1px rgba(6, 182, 212, 0.3),
			0 4px 16px rgba(6, 182, 212, 0.3),
			inset 0 1px 0 rgba(255,255,255,0.15);

		&:hover {
			transform: translateY(-2px) scale(1.02);
			box-shadow:
				0 0 0 1px rgba(139, 92, 246, 0.5),
				0 8px 28px rgba(139, 92, 246, 0.4),
				0 4px 12px rgba(6, 182, 212, 0.3),
				inset 0 1px 0 rgba(255,255,255,0.2);
		}
		&:active { transform: translateY(0) scale(0.99); }
	}

	/* ── Default ── */
	&.default {
		background: var(--button-bg-default, rgba(31, 41, 55, 0.8));
		border-color: rgba(6, 182, 212, 0.3);
		color: #f1f5f9;
		backdrop-filter: blur(6px);

		&:hover {
			background: rgba(6, 182, 212, 0.25);
			border-color: rgba(6, 182, 212, 0.7);
			color: #ffffff;
			transform: translateY(-1px);
			box-shadow: 0 4px 16px rgba(6, 182, 212, 0.3);
		}
		&:active { transform: translateY(0); color: #ffffff; }
	}

	/* ── Danger ── */
	&.danger {
		background: var(--button-bg-danger, rgba(239, 68, 68, 0.15));
		border-color: rgba(239, 68, 68, 0.35);
		color: var(--button-text-danger, #f87171);

		&:hover {
			background: var(--button-hover-bg-danger);
			border-color: rgba(239, 68, 68, 0.6);
			box-shadow: 0 4px 16px rgba(239, 68, 68, 0.25);
		}
	}

	/* ── Success ── */
	&.success {
		background: var(--button-bg-success, rgba(16, 185, 129, 0.15));
		border-color: rgba(16, 185, 129, 0.35);
		color: var(--button-text-success, #34d399);

		&:hover {
			background: var(--button-hover-bg-success);
			border-color: rgba(16, 185, 129, 0.6);
			box-shadow: 0 4px 16px rgba(16, 185, 129, 0.25);
		}
	}

	/* ── Sizes ── */
	&.large  { font-size: var(--button-font-size-lg, 1rem); padding: 13px 26px; }
	&.medium { font-size: var(--button-font-size-md, 0.85rem); padding: 9px 18px; }
	&.small  { font-size: 0.78rem; padding: 5px 11px; letter-spacing: 0.02em; }

	/* ── Icon Only ── */
	&.icon-only {
		padding: 0;
		aspect-ratio: 1 / 1;
		&.large  { width: 42px; height: 42px; }
		&.medium { width: 34px; height: 34px; }
		&.small  { width: 28px; height: 28px; }
	}
}
</style>
