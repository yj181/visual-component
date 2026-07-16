<script setup lang="ts">
/**
 * 快捷键面板
 */
import { ref } from 'vue'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'close'): void
}>()

// 组件存在即打开；卸载时 composable 自动还原焦点
const open = ref(true)
useModalA11y(open, () => emit('close'))

interface Shortcut {
  keyT: string
  descT: string
}

const shortcuts: Shortcut[] = [
  { keyT: 'undoKey', descT: 'undo' },
  { keyT: 'redoKey', descT: 'redo' },
  { keyT: 'deleteKey', descT: 'deleteSelected' },
  { keyT: 'dragKey', descT: 'drag' },
  { keyT: 'selectKey', descT: 'select' },
  { keyT: 'contextMenuKey', descT: 'contextMenu' },
  { keyT: 'scrollKey', descT: 'scroll' },
  { keyT: 'closeKey', descT: 'close' },
]
</script>

<template>
  <div
    class="vcl-shortcuts-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vcl-shortcuts-title"
    data-vcl-modal
    @click.self="emit('close')"
  >
    <div class="vcl-shortcuts-modal__content">
      <div class="vcl-shortcuts-modal__header">
        <h3 id="vcl-shortcuts-title">{{ t('shortcuts.title') }}</h3>
        <button class="vcl-shortcuts-modal__close" :aria-label="t('common.close')" @click="emit('close')">×</button>
      </div>
      <div class="vcl-shortcuts-modal__body">
        <div
          v-for="(item, idx) in shortcuts"
          :key="idx"
          class="vcl-shortcut-item"
        >
          <span class="vcl-shortcut-item__key">{{ t('shortcuts.' + item.keyT) }}</span>
          <span class="vcl-shortcut-item__desc">{{ t('shortcuts.' + item.descT) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-shortcuts-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.vcl-shortcuts-modal__content {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  width: 500px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.vcl-shortcuts-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-shortcuts-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-shortcuts-modal__close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-shortcuts-modal__body {
  padding: 16px 20px;
  overflow-y: auto;
}
.vcl-shortcut-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--vcl-border-lighter);
}
.vcl-shortcut-item:last-child {
  border-bottom: none;
}
.vcl-shortcut-item__key {
  font-family: monospace;
  font-size: 13px;
  background: var(--vcl-fill-light);
  padding: 4px 8px;
  border-radius: 4px;
  color: var(--vcl-text-primary);
  min-width: 140px;
  text-align: center;
}
.vcl-shortcut-item__desc {
  font-size: 14px;
  color: var(--vcl-text-regular);
}
</style>
