<script setup lang="ts">
/** 弹窗 */
import { ref, watch, nextTick } from 'vue'

interface Props {
  title?: string
  visible?: boolean
  width?: string
  closeOnClickOverlay?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '弹窗',
  visible: false,
  width: '500px',
  closeOnClickOverlay: true,
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'close'): void
  (e: 'confirm'): void
}>()

const modalRef = ref<HTMLElement | null>(null)

function close() {
  emit('update:visible', false)
  emit('close')
}

function onOverlayClick() {
  if (closeOnClickOverlay) {
    close()
  }
}

// 弹窗打开时自动聚焦第一个可聚焦元素
watch(
  () => props.visible,
  async (val) => {
    if (val) {
      await nextTick()
      const focusable = modalRef.value?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      focusable?.focus()
    }
  }
)
</script>

<template>
  <Teleport to="body">
    <Transition name="vcl-modal">
      <div v-if="visible" class="vcl-modal__overlay" @click.self="onOverlayClick">
        <div class="vcl-modal" ref="modalRef" :style="{ width }" tabindex="-1">
          <div class="vcl-modal__header">
            <h3>{{ title }}</h3>
            <button class="vcl-modal__close" @click="close">×</button>
          </div>
          <div class="vcl-modal__body">
            <slot />
          </div>
          <div class="vcl-modal__footer">
            <button class="vcl-modal__btn vcl-modal__btn--default" @click="close">取消</button>
            <button class="vcl-modal__btn vcl-modal__btn--primary" @click="emit('confirm')">确定</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.vcl-modal-enter-active,
.vcl-modal-leave-active {
  transition: opacity 0.2s ease;
}
.vcl-modal-enter-from,
.vcl-modal-leave-to {
  opacity: 0;
}
.vcl-modal-enter-active .vcl-modal,
.vcl-modal-leave-active .vcl-modal {
  transition: transform 0.2s ease;
}
.vcl-modal-enter-from .vcl-modal,
.vcl-modal-leave-to .vcl-modal {
  transform: scale(0.95);
}

.vcl-modal__overlay {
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
.vcl-modal {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}
.vcl-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-modal__close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-modal__body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}
.vcl-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
}
.vcl-modal__btn {
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;
}
.vcl-modal__btn--default {
  border: 1px solid var(--vcl-border-base);
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
}
.vcl-modal__btn--default:hover {
  border-color: var(--vcl-color-primary);
  color: var(--vcl-color-primary);
}
.vcl-modal__btn--primary {
  border: none;
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
}
.vcl-modal__btn--primary:hover {
  background: var(--vcl-color-primary);
}
</style>
