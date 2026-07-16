<script setup lang="ts">
/** 提示/警告框 */
interface Props {
  type?: 'info' | 'success' | 'warning' | 'danger'
  title?: string
  description?: string
  closable?: boolean
  showIcon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  title: '',
  description: '',
  closable: false,
  showIcon: true,
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const icons: Record<string, string> = {
  info: 'ℹ️',
  success: '✅',
  warning: '⚠️',
  danger: '❌',
}

const typeColors: Record<string, { bg: string; border: string; color: string }> = {
  info: { bg: '#edf2fc', border: '#d9ecff', color: '#909399' },
  success: { bg: '#f0f9eb', border: '#e1f3d8', color: '#67c23a' },
  warning: { bg: '#fdf6ec', border: '#faecd8', color: '#e6a23c' },
  danger: { bg: '#fef0f0', border: '#fde2e2', color: '#f56c6c' },
}

function onClose() {
  emit('close')
}
</script>

<template>
  <div
    class="vcl-alert"
    :style="{
      backgroundColor: typeColors[type].bg,
      border: `1px solid ${typeColors[type].border}`,
    }"
  >
    <span v-if="showIcon" class="vcl-alert__icon">{{ icons[type] }}</span>
    <div class="vcl-alert__content">
      <span v-if="title" class="vcl-alert__title">{{ title }}</span>
      <span v-if="description" class="vcl-alert__desc">{{ description }}</span>
    </div>
    <button v-if="closable" class="vcl-alert__close" @click="onClose">×</button>
  </div>
</template>

<style scoped>
.vcl-alert {
  display: flex;
  align-items: flex-start;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 12px;
}
.vcl-alert__icon {
  font-size: 18px;
  margin-right: 8px;
  flex-shrink: 0;
}
.vcl-alert__content {
  flex: 1;
}
.vcl-alert__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vcl-text-primary);
}
.vcl-alert__desc {
  font-size: 13px;
  color: var(--vcl-text-regular);
  margin-top: 2px;
}
.vcl-alert__close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  flex-shrink: 0;
}
</style>
