<script setup lang="ts">
interface Props {
  text?: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'default'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  text: '按钮',
  type: 'default',
  size: 'medium',
  disabled: false,
  block: false,
})

defineEmits<{
  (e: 'click'): void
}>()
</script>

<template>
  <button
    class="vcl-button"
    :class="[
      `vcl-button--${type}`,
      `vcl-button--${size}`,
      { 'vcl-button--block': block, 'vcl-button--disabled': disabled }
    ]"
    :disabled="disabled"
    @click="$emit('click')"
  >
    {{ text }}
  </button>
</template>

<style scoped>
.vcl-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  outline: none;
  user-select: none;
}
.vcl-button:hover:not(.vcl-button--disabled) {
  opacity: 0.85;
}
.vcl-button:active:not(.vcl-button--disabled) {
  transform: scale(0.98);
}
.vcl-button--disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.vcl-button--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border-color: var(--vcl-color-primary);
}
.vcl-button--success {
  background: var(--vcl-color-success);
  color: var(--vcl-color-on-accent);
  border-color: var(--vcl-color-success);
}
.vcl-button--warning {
  background: var(--vcl-color-warning);
  color: var(--vcl-color-on-accent);
  border-color: var(--vcl-color-warning);
}
.vcl-button--danger {
  background: var(--vcl-color-danger);
  color: var(--vcl-color-on-accent);
  border-color: var(--vcl-color-danger);
}
.vcl-button--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
}
.vcl-button--small {
  padding: 5px 11px;
  font-size: 12px;
}
.vcl-button--medium {
  padding: 8px 15px;
  font-size: 14px;
}
.vcl-button--large {
  padding: 12px 19px;
  font-size: 16px;
}
.vcl-button--block {
  width: 100%;
}
</style>
