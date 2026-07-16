<script setup lang="ts">
/** 标签 */
interface Props {
  text?: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'small' | 'medium' | 'large'
  closable?: boolean
  round?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  text: '标签',
  type: 'info',
  size: 'medium',
  closable: false,
  round: false,
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const colors: Record<string, { bg: string; color: string }> = {
  primary: { bg: '#ecf5ff', color: '#409eff' },
  success: { bg: '#f0f9eb', color: '#67c23a' },
  warning: { bg: '#fdf6ec', color: '#e6a23c' },
  danger: { bg: '#fef0f0', color: '#f56c6c' },
  info: { bg: '#f4f4f5', color: '#909399' },
}
</script>

<template>
  <span
    class="vcl-tag"
    :class="[
      `vcl-tag--${type}`,
      `vcl-tag--${size}`,
      { 'vcl-tag--round': round }
    ]"
    :style="{ backgroundColor: colors[type].bg, color: colors[type].color }"
  >
    {{ text }}
    <button v-if="closable" class="vcl-tag__close" @click.stop="emit('close')">×</button>
  </span>
</template>

<style scoped>
.vcl-tag {
  display: inline-flex;
  align-items: center;
  font-weight: 500;
  white-space: nowrap;
}
.vcl-tag--small { padding: 2px 6px; font-size: 11px; }
.vcl-tag--medium { padding: 4px 10px; font-size: 12px; }
.vcl-tag--large { padding: 6px 14px; font-size: 14px; }
.vcl-tag--round { border-radius: 50px; }
.vcl-tag:not(.vcl-tag--round) { border-radius: 4px; }
.vcl-tag__close {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  font-size: 14px;
  margin-left: 4px;
  opacity: 0.6;
  padding: 0;
  line-height: 1;
}
.vcl-tag__close:hover { opacity: 1; }
</style>
