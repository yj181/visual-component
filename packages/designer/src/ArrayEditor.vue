<script setup lang="ts">
/**
 * 数组型 prop 的结构化弹窗编辑器
 *
 * - 进入时深拷贝 modelValue 到 localRows，编辑期间不联动画布，
 *   点「保存」才 emit（与 PropertyPanel JSON 弹窗行为一致，避免每次键入进历史栈）。
 * - 支持「表单 / JSON」两种模式互切：表单按 schema.fields 渲染行，JSON 直接编辑数组文本。
 * - 复用 useModalA11y 做 Esc 关闭 + 焦点 trap + 焦点还原。
 *
 * 更新链路：保存 → emit('update:modelValue') → PropertyPanel.onPropChange
 *   → Designer.onUpdateProps → watch(schema, deep) → 撤销重做 + 自动保存。
 */
import { ref, watch } from 'vue'
import type { ArraySchema, ArrayFieldDef } from './arraySchemas'
import { fieldLabels } from '@vcl/components'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

interface Props {
  modelValue: any[]
  schema: ArraySchema
  title: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: any[]): void
  (e: 'close'): void
}>()

const open = ref(true)
const mode = ref<'form' | 'json'>('form')
const localRows = ref<any[]>([])
const jsonInput = ref('')
const jsonError = ref(false)

/** 深拷贝进入编辑（modelValue 来自画布 schema，编辑副本避免污染） */
function loadFromModel() {
  const src = Array.isArray(props.modelValue) ? props.modelValue : []
  localRows.value = JSON.parse(JSON.stringify(src))
}
loadFromModel()

/** 字段显示名：先 i18n，未命中回退 schema 声明的中文 label */
function fieldLabel(def: ArrayFieldDef): string {
  return t('field.' + def.key, fieldLabels[def.key] || def.label)
}

/** 枚举选项显示名：先 i18n，未命中回退 schema 声明 */
function optionLabel(opt: { value: string; label: string }): string {
  return t('property.arrayOpt.' + opt.value, opt.label)
}

function addRow() {
  localRows.value.push(JSON.parse(JSON.stringify(props.schema.newItem)))
}

function removeRow(index: number) {
  localRows.value.splice(index, 1)
}

function moveUp(index: number) {
  if (index <= 0) return
  const arr = localRows.value
  ;[arr[index - 1], arr[index]] = [arr[index], arr[index - 1]]
}

function moveDown(index: number) {
  const arr = localRows.value
  if (index >= arr.length - 1) return
  ;[arr[index], arr[index + 1]] = [arr[index + 1], arr[index]]
}

/** 切到 JSON 模式：把当前行序列化进去 */
function switchToJson() {
  jsonInput.value = JSON.stringify(localRows.value, null, 2)
  jsonError.value = false
  mode.value = 'json'
}

/** 切回表单模式：解析 JSON 回填行；解析失败留在 JSON 模式并提示 */
function switchToForm() {
  try {
    const parsed = JSON.parse(jsonInput.value)
    if (Array.isArray(parsed)) {
      localRows.value = parsed
      jsonError.value = false
      mode.value = 'form'
    } else {
      jsonError.value = true
      alert(t('property.jsonInvalid'))
    }
  } catch {
    jsonError.value = true
    alert(t('property.jsonInvalid'))
  }
}

function save() {
  // 若停留在 JSON 模式，先尝试解析；失败则阻止保存
  if (mode.value === 'json') {
    try {
      const parsed = JSON.parse(jsonInput.value)
      if (!Array.isArray(parsed)) throw new Error('not array')
      localRows.value = parsed
    } catch {
      alert(t('property.jsonInvalid'))
      return
    }
  }
  emit('update:modelValue', JSON.parse(JSON.stringify(localRows.value)))
  emit('close')
}

function cancel() {
  emit('close')
}

// 组件存在即打开；关闭由父组件 v-if 移除触发卸载
useModalA11y(open, () => emit('close'))

// modelValue 变化时（理论上打开后不变）重载，保证弹窗内容与外部同步
watch(() => props.modelValue, loadFromModel)
</script>

<template>
  <div
    class="vcl-array-editor"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="'vcl-array-editor-title'"
    data-vcl-modal
  >
    <div class="vcl-array-editor__header">
      <span id="vcl-array-editor-title" class="vcl-array-editor__title">{{ title }}</span>
      <div class="vcl-array-editor__mode">
        <button
          v-if="mode === 'form'"
          class="vcl-array-editor__mode-btn"
          @click="switchToJson"
        >{} JSON</button>
        <button
          v-else
          class="vcl-array-editor__mode-btn"
          @click="switchToForm"
        >⊞ {{ t('property.arrayEditor.formMode', '表单') }}</button>
        <button class="vcl-array-editor__close" :aria-label="t('common.close')" @click="cancel">×</button>
      </div>
    </div>

    <!-- 表单模式 -->
    <div v-if="mode === 'form'" class="vcl-array-editor__body">
      <div v-if="!localRows.length" class="vcl-array-editor__empty">
        {{ t('property.arrayEditor.empty', '暂无数据，点击下方添加') }}
      </div>
      <div
        v-for="(row, idx) in localRows"
        :key="idx"
        class="vcl-array-editor__row"
      >
        <div class="vcl-array-editor__fields">
          <div v-for="def in schema.fields" :key="def.key" class="vcl-array-editor__field">
            <label class="vcl-array-editor__field-label">{{ fieldLabel(def) }}</label>
            <input
              v-if="def.type === 'text'"
              type="text"
              class="vcl-array-editor__input"
              :placeholder="def.placeholder"
              :value="row[def.key] ?? ''"
              @input="row[def.key] = ($event.target as HTMLInputElement).value"
            >
            <select
              v-else
              class="vcl-array-editor__select"
              :value="row[def.key] ?? ''"
              @change="row[def.key] = ($event.target as HTMLSelectElement).value"
            >
              <option v-for="opt in def.options" :key="opt.value" :value="opt.value">
                {{ optionLabel(opt) }}
              </option>
            </select>
          </div>
        </div>
        <div class="vcl-array-editor__ops">
          <button
            class="vcl-array-editor__op"
            :disabled="idx === 0"
            :aria-label="t('property.arrayEditor.moveUp', '上移')"
            @click="moveUp(idx)"
          >↑</button>
          <button
            class="vcl-array-editor__op"
            :disabled="idx === localRows.length - 1"
            :aria-label="t('property.arrayEditor.moveDown', '下移')"
            @click="moveDown(idx)"
          >↓</button>
          <button
            class="vcl-array-editor__op vcl-array-editor__op--danger"
            :aria-label="t('common.delete')"
            @click="removeRow(idx)"
          >✕</button>
        </div>
      </div>
      <button class="vcl-array-editor__add" @click="addRow">
        {{ t('property.arrayEditor.add', '+ 添加') }}
      </button>
    </div>

    <!-- JSON 模式 -->
    <div v-else class="vcl-array-editor__body vcl-array-editor__body--json">
      <textarea v-model="jsonInput" class="vcl-array-editor__json" :class="{ 'vcl-array-editor__json--error': jsonError }" />
    </div>

    <div class="vcl-array-editor__footer">
      <button class="vcl-array-editor__btn vcl-array-editor__btn--default" @click="cancel">{{ t('common.cancel') }}</button>
      <button class="vcl-array-editor__btn vcl-array-editor__btn--primary" @click="save">{{ t('common.save') }}</button>
    </div>
  </div>
</template>

<style scoped>
.vcl-array-editor {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--vcl-bg-base);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  width: 560px;
  max-width: 92vw;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  z-index: 1000;
}
.vcl-array-editor__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--vcl-border-light);
  flex-shrink: 0;
}
.vcl-array-editor__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vcl-text-primary);
}
.vcl-array-editor__mode {
  display: flex;
  align-items: center;
  gap: 6px;
}
.vcl-array-editor__mode-btn {
  padding: 3px 8px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-fill);
  color: var(--vcl-text-regular);
  font-size: 12px;
  cursor: pointer;
}
.vcl-array-editor__mode-btn:hover {
  border-color: var(--vcl-color-primary);
  color: var(--vcl-color-primary);
}
.vcl-array-editor__close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  line-height: 1;
}
.vcl-array-editor__body {
  padding: 16px;
  overflow-y: auto;
  flex: 1;
}
.vcl-array-editor__empty {
  text-align: center;
  color: var(--vcl-text-placeholder);
  font-size: 13px;
  padding: 32px 0;
}
.vcl-array-editor__row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 10px;
  margin-bottom: 8px;
  border: 1px solid var(--vcl-border-light);
  border-radius: 6px;
  background: var(--vcl-fill-light);
}
.vcl-array-editor__fields {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
}
.vcl-array-editor__field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 90px;
  flex: 1;
}
.vcl-array-editor__field-label {
  font-size: 11px;
  color: var(--vcl-text-secondary);
}
.vcl-array-editor__input,
.vcl-array-editor__select {
  height: 28px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 6px;
  font-size: 13px;
  color: var(--vcl-text-regular);
  background: var(--vcl-bg-base);
  box-sizing: border-box;
  width: 100%;
}
.vcl-array-editor__input:focus,
.vcl-array-editor__select:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-array-editor__ops {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
}
.vcl-array-editor__op {
  width: 24px;
  height: 22px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  font-size: 12px;
  cursor: pointer;
  line-height: 1;
}
.vcl-array-editor__op:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.vcl-array-editor__op--danger:hover {
  background: var(--vcl-danger-bg);
  color: var(--vcl-color-danger);
  border-color: var(--vcl-color-danger);
}
.vcl-array-editor__add {
  width: 100%;
  padding: 6px 8px;
  border: 1px dashed var(--vcl-border-base);
  border-radius: 4px;
  background: transparent;
  color: var(--vcl-color-primary);
  font-size: 12px;
  cursor: pointer;
  margin-top: 4px;
}
.vcl-array-editor__add:hover {
  border-color: var(--vcl-color-primary);
  background: var(--vcl-primary-tint);
}
.vcl-array-editor__body--json {
  padding: 12px;
}
.vcl-array-editor__json {
  width: 100%;
  min-height: 320px;
  padding: 12px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  resize: vertical;
  box-sizing: border-box;
  color: var(--vcl-text-regular);
}
.vcl-array-editor__json--error {
  border-color: var(--vcl-color-danger);
}
.vcl-array-editor__footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
  flex-shrink: 0;
}
.vcl-array-editor__btn {
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}
.vcl-array-editor__btn--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  border: 1px solid var(--vcl-border-base);
}
.vcl-array-editor__btn--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border: none;
}
</style>
