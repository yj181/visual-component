<script setup lang="ts">
/**
 * 页面状态面板 — 编辑组件间共享的数据状态（pageState 种子）
 *
 * 状态是一个 JSON 对象，组件通过「数据绑定」按路径读取（如 users、title、a.b），
 * 事件处理器可通过注入的 state 读写。这里编辑的是初始种子，应用后会重置运行时状态。
 */
import { ref, watch } from 'vue'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

interface Props {
  state: Record<string, any>
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'apply', seed: Record<string, any>): void
  (e: 'close'): void
}>()

const text = ref('')
const error = ref('')

const open = ref(true)
useModalA11y(open, () => emit('close'))

watch(
  () => props.state,
  (s) => { text.value = JSON.stringify(s, null, 2) },
  { immediate: true, deep: true },
)

function onApply() {
  error.value = ''
  try {
    const parsed = JSON.parse(text.value)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      error.value = t('state.errNotObject')
      return
    }
    emit('apply', parsed)
    emit('close')
  } catch (e: any) {
    error.value = t('state.errJsonParse', { msg: e.message })
  }
}
</script>

<template>
  <div
    class="vcl-state-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vcl-state-title"
    data-vcl-modal
    @click.self="emit('close')"
  >
    <div class="vcl-state-modal">
      <div class="vcl-state-modal__header">
        <h3 id="vcl-state-title">{{ t('state.title') }}</h3>
        <button class="vcl-state-modal__close" :aria-label="t('common.close')" @click="emit('close')">×</button>
      </div>
      <div class="vcl-state-modal__body">
        <p class="vcl-state-tip">{{ t('state.tip') }}</p>
        <textarea v-model="text" class="vcl-state-textarea" spellcheck="false" />
        <div v-if="error" class="vcl-state-error">{{ error }}</div>
      </div>
      <div class="vcl-state-modal__footer">
        <button class="vcl-state-btn vcl-state-btn--default" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button class="vcl-state-btn vcl-state-btn--primary" @click="onApply">{{ t('state.apply') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-state-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
}
.vcl-state-modal {
  background: var(--vcl-bg-base);
  border-radius: 10px;
  width: 560px;
  max-width: 92vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}
.vcl-state-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-state-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-state-modal__close {
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  line-height: 1;
}
.vcl-state-modal__body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}
.vcl-state-tip {
  font-size: 12px;
  color: var(--vcl-text-secondary);
  line-height: 1.7;
  margin: 0 0 12px;
}
.vcl-state-tip code {
  background: var(--vcl-fill);
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 12px;
  color: var(--vcl-color-danger);
}
.vcl-state-textarea {
  width: 100%;
  min-height: 240px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 6px;
  padding: 12px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  color: var(--vcl-text-primary);
  background: var(--vcl-fill);
  resize: vertical;
  box-sizing: border-box;
}
.vcl-state-textarea:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-state-error {
  margin-top: 8px;
  color: var(--vcl-color-danger);
  font-size: 13px;
}
.vcl-state-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}
.vcl-state-btn {
  padding: 8px 18px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}
.vcl-state-btn--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  border: 1px solid var(--vcl-border-base);
}
.vcl-state-btn--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border: 1px solid var(--vcl-color-primary);
}
</style>
