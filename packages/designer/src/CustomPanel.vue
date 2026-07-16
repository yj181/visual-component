<script setup lang="ts">
/**
 * 自定义组件面板
 *
 * 用基于 h 的 render 代码定义组件，存 localStorage，注册进 registry。
 * 提供一个示例预填，方便上手。
 */
import { ref, reactive } from 'vue'
import {
  getCustomDefs,
  saveCustomComponents,
  type CustomComponentDef,
} from './customRegistry'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

const emit = defineEmits<{ (e: 'close'): void }>()

const open = ref(true)
useModalA11y(open, () => emit('close'))

const defs = ref<CustomComponentDef[]>(getCustomDefs())

const EXAMPLE = `// 可用 h(标签, data, children) 和 props
// 例：一个带颜色边框的信息块
return h('div', {
  style: {
    padding: props.padding || '12px',
    border: '1px dashed ' + (props.color || '#999'),
    borderRadius: '4px',
    color: props.color || '#333',
  }
}, props.text || '自定义组件')`

const form = reactive<CustomComponentDef>({
  type: '',
  label: '',
  icon: '🧩',
  defaultProps: { text: '示例', color: '#409eff', padding: '12px' },
  renderCode: EXAMPLE,
})
const defaultPropsText = ref(JSON.stringify(form.defaultProps, null, 2))
const error = ref('')

function addDef() {
  error.value = ''
  if (!form.type.trim()) {
    error.value = t('custom.errType')
    return
  }
  if (!form.label.trim()) {
    error.value = t('custom.errLabel')
    return
  }
  if (defs.value.some((d) => d.type === form.type)) {
    error.value = t('custom.errTypeExists', { type: form.type })
    return
  }
  let dp: Record<string, any>
  try {
    dp = JSON.parse(defaultPropsText.value || '{}')
  } catch (e: any) {
    error.value = t('custom.errDefaultProps', { msg: e.message })
    return
  }
  // 校验 render 代码可编译
  try {
    new Function('h', 'props', form.renderCode)
  } catch (e: any) {
    error.value = t('custom.errRender', { msg: e.message })
    return
  }

  const def: CustomComponentDef = {
    type: form.type.trim(),
    label: form.label.trim(),
    icon: form.icon || '🧩',
    defaultProps: dp,
    renderCode: form.renderCode,
  }
  defs.value.push(def)
  saveCustomComponents(defs.value)
  // 重置表单
  form.type = ''
  form.label = ''
}

function removeDef(type: string) {
  defs.value = defs.value.filter((d) => d.type !== type)
  saveCustomComponents(defs.value)
}
</script>

<template>
  <div
    class="vcl-cp-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vcl-cp-title"
    data-vcl-modal
    @click.self="emit('close')"
  >
    <div class="vcl-cp-modal">
      <div class="vcl-cp-modal__header">
        <h3 id="vcl-cp-title">{{ t('custom.title') }}</h3>
        <button class="vcl-cp-modal__close" :aria-label="t('common.close')" @click="emit('close')">×</button>
      </div>
      <div class="vcl-cp-modal__body">
        <!-- 已注册列表 -->
        <div v-if="defs.length" class="vcl-cp-section">
          <div class="vcl-cp-section__title">{{ t('custom.registered') }}</div>
          <div v-for="d in defs" :key="d.type" class="vcl-cp-item">
            <span class="vcl-cp-item__icon">{{ d.icon }}</span>
            <span class="vcl-cp-item__label">{{ d.label }}</span>
            <span class="vcl-cp-item__type">{{ d.type }}</span>
            <button class="vcl-cp-item__del" :aria-label="t('common.delete')" @click="removeDef(d.type)">✕</button>
          </div>
        </div>

        <!-- 新增表单 -->
        <div class="vcl-cp-section">
          <div class="vcl-cp-section__title">{{ t('custom.addTitle') }}</div>
          <div class="vcl-cp-row">
            <label>{{ t('custom.typeLabel') }}</label>
            <input v-model="form.type" class="vcl-cp-input" :placeholder="t('custom.typePh')" />
          </div>
          <div class="vcl-cp-row">
            <label>{{ t('custom.nameLabel') }}</label>
            <input v-model="form.label" class="vcl-cp-input" :placeholder="t('custom.namePh')" />
          </div>
          <div class="vcl-cp-row">
            <label>{{ t('custom.iconLabel') }}</label>
            <input v-model="form.icon" class="vcl-cp-input" :placeholder="t('custom.iconPh')" />
          </div>
          <div class="vcl-cp-row vcl-cp-row--top">
            <label>{{ t('custom.defaultProps') }}</label>
            <textarea v-model="defaultPropsText" class="vcl-cp-textarea" rows="3" spellcheck="false" />
          </div>
          <div class="vcl-cp-row vcl-cp-row--top">
            <label>{{ t('custom.renderCode') }}</label>
            <textarea v-model="form.renderCode" class="vcl-cp-textarea vcl-cp-textarea--code" rows="7" spellcheck="false" />
          </div>
          <div v-if="error" class="vcl-cp-error">{{ error }}</div>
          <button class="vcl-cp-btn vcl-cp-btn--primary" @click="addDef">{{ t('custom.register') }}</button>
        </div>
      </div>
      <div class="vcl-cp-modal__footer">
        <button class="vcl-cp-btn vcl-cp-btn--default" @click="emit('close')">{{ t('custom.done') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-cp-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
}
.vcl-cp-modal {
  background: var(--vcl-bg-base);
  border-radius: 10px;
  width: 600px;
  max-width: 92vw;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}
.vcl-cp-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-cp-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-cp-modal__close {
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  line-height: 1;
}
.vcl-cp-modal__body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}
.vcl-cp-section {
  margin-bottom: 20px;
}
.vcl-cp-section__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--vcl-text-secondary);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.vcl-cp-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: var(--vcl-fill);
  border-radius: 6px;
  margin-bottom: 6px;
}
.vcl-cp-item__icon {
  font-size: 16px;
}
.vcl-cp-item__label {
  font-size: 13px;
  color: var(--vcl-text-primary);
}
.vcl-cp-item__type {
  font-size: 12px;
  color: var(--vcl-color-primary);
  font-family: monospace;
  flex: 1;
}
.vcl-cp-item__del {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: var(--vcl-danger-bg);
  color: var(--vcl-color-danger);
  cursor: pointer;
  font-size: 12px;
}
.vcl-cp-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.vcl-cp-row--top {
  align-items: flex-start;
}
.vcl-cp-row label {
  width: 80px;
  font-size: 13px;
  color: var(--vcl-text-regular);
  flex-shrink: 0;
  padding-top: 2px;
}
.vcl-cp-input {
  flex: 1;
  height: 32px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  color: var(--vcl-text-primary);
  background: var(--vcl-bg-base);
  box-sizing: border-box;
}
.vcl-cp-input:focus,
.vcl-cp-textarea:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-cp-textarea {
  flex: 1;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 8px;
  font-size: 13px;
  color: var(--vcl-text-primary);
  background: var(--vcl-bg-base);
  resize: vertical;
  box-sizing: border-box;
}
.vcl-cp-textarea--code {
  font-family: 'Courier New', monospace;
  background: var(--vcl-fill);
}
.vcl-cp-error {
  color: var(--vcl-color-danger);
  font-size: 13px;
  margin-bottom: 10px;
}
.vcl-cp-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}
.vcl-cp-btn--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border: 1px solid var(--vcl-color-primary);
}
.vcl-cp-btn--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  border: 1px solid var(--vcl-border-base);
}
.vcl-cp-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}
</style>
