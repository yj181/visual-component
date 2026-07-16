<script setup lang="ts">
/**
 * 右侧属性配置面板
 * 编辑选中组件的 props，支持多种编辑器类型
 */
import type { SchemaNode } from '@vcl/renderer'
import { ref, watch, computed } from 'vue'
import { enumOptions, fieldLabels } from '@vcl/components'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'
import { arraySchemas } from './arraySchemas'
import ArrayEditor from './ArrayEditor.vue'

const { t } = useI18n()

interface Props {
  node: SchemaNode | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update-props', id: string, props: Record<string, any>): void
  (e: 'update-events', id: string, events: Record<string, string>): void
  (e: 'update-bindings', id: string, bindings: Record<string, string>): void
}>()

const editProps = ref<Record<string, any>>({})
const editEvents = ref<{ name: string; handler: string }[]>([])
const editBindings = ref<{ prop: string; path: string }[]>([])
const jsonEditMode = ref<string | null>(null)
const jsonInput = ref('')
// 数组结构化编辑器（columns/actions/options/tabs）
const arrayEditorKey = ref<string | null>(null)
const arrayEditorOpen = ref(false)

watch(
  () => props.node,
  (node) => {
    if (node) {
      editProps.value = { ...node.props }
      editEvents.value = Object.entries(node.events || {}).map(([name, handler]) => ({ name, handler }))
      editBindings.value = Object.entries(node.bindings || {}).map(([prop, path]) => ({ prop, path }))
    }
  },
  { immediate: true }
)

function onPropChange(key: string, value: any) {
  editProps.value[key] = value
  if (props.node) {
    emit('update-props', props.node.id, { ...editProps.value })
  }
}

function getPropType(key: string, value: any): 'text' | 'number' | 'select' | 'color' | 'boolean' | 'textarea' | 'json' | 'array-editor' {
  // 字段固定的数组优先走结构化编辑器（columns/actions/options/tabs）
  if (key in arraySchemas) return 'array-editor'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return 'number'
  if (key === 'color') return 'color'
  if (typeof value === 'object') return 'json'
  if (key === 'options' || key === 'tabs') return 'json'
  if (key in enumOptions) return 'select'
  if (key === 'description' || key === 'text') return 'textarea'
  if (typeof value === 'string' && value.length > 30) return 'textarea'
  if (typeof value === 'string') return 'text'
  return 'text'
}

function getEnumOptions(key: string) {
  return enumOptions[key] || []
}

function formatLabel(key: string): string {
  return t('field.' + key, fieldLabels[key] || key)
}

function enumLabel(key: string, value: string | boolean): string {
  const opt = (enumOptions[key] || []).find((o) => o.value === value)
  return t('enum.' + key + '.' + String(value), opt ? opt.label : String(value))
}

function openJsonEditor(key: string) {
  jsonEditMode.value = key
  jsonInput.value = JSON.stringify(editProps.value[key], null, 2)
}

function saveJson() {
  if (!jsonEditMode.value) return
  try {
    const parsed = JSON.parse(jsonInput.value)
    editProps.value[jsonEditMode.value] = parsed
    if (props.node) {
      emit('update-props', props.node.id, { ...editProps.value })
    }
  } catch (e) {
    alert(t('property.jsonInvalid'))
    return
  }
  jsonEditMode.value = null
  jsonInput.value = ''
}

function cancelJson() {
  jsonEditMode.value = null
  jsonInput.value = ''
}

// 数组结构化编辑器
function openArrayEditor(key: string) {
  arrayEditorKey.value = key
  arrayEditorOpen.value = true
}

function onArrayEditorSave(value: any[]) {
  if (arrayEditorKey.value) {
    onPropChange(arrayEditorKey.value, value)
  }
  arrayEditorOpen.value = false
}

// 事件管理
function addEvent() {
  editEvents.value.push({ name: '', handler: '' })
  emitEvents()
}

function removeEvent(index: number) {
  editEvents.value.splice(index, 1)
  emitEvents()
}

function emitEvents() {
  if (!props.node) return
  const events: Record<string, string> = {}
  for (const entry of editEvents.value) {
    if (entry.name && entry.handler) {
      events[entry.name] = entry.handler
    }
  }
  emit('update-events', props.node.id, events)
}

// 数据绑定管理
const propKeys = computed(() => Object.keys(editProps.value))

function addBinding() {
  editBindings.value.push({ prop: '', path: '' })
  emitBindings()
}

function removeBinding(index: number) {
  editBindings.value.splice(index, 1)
  emitBindings()
}

function emitBindings() {
  if (!props.node) return
  const bindings: Record<string, string> = {}
  for (const entry of editBindings.value) {
    if (entry.prop && entry.path) {
      bindings[entry.prop] = entry.path
    }
  }
  emit('update-bindings', props.node.id, bindings)
}

// 节点路径
const nodePath = computed(() => {
  if (!props.node) return ''
  return `${props.node.type} (#${props.node.id.slice(-6)})`
})

useModalA11y(jsonEditMode as any, () => cancelJson())
</script>

<template>
  <div class="vcl-property-panel">
    <div class="vcl-property-panel__title">{{ t('property.title') }}</div>

    <div v-if="!node" class="vcl-property-panel__empty">
      <p>{{ t('property.empty') }}</p>
    </div>

    <div v-else class="vcl-property-panel__content">
      <div class="vcl-property-panel__header">
        <span class="vcl-property-panel__type">{{ node.type }}</span>
        <span class="vcl-property-panel__id">#{{ node.id.slice(-6) }}</span>
      </div>

      <div
        v-for="(value, key) in editProps"
        :key="key"
        class="vcl-property-panel__field"
      >
        <label class="vcl-property-panel__field-label">
          {{ formatLabel(key) }}
        </label>

        <!-- Boolean 开关 -->
        <label v-if="getPropType(key, value) === 'boolean'" class="vcl-switch">
          <input
            type="checkbox"
            :checked="value"
            @change="onPropChange(key, ($event.target as HTMLInputElement).checked)"
          />
          <span class="vcl-switch__dot" />
        </label>

        <!-- 下拉选择 -->
        <select
          v-else-if="getPropType(key, value) === 'select'"
          class="vcl-select-field"
          :value="value"
          @change="onPropChange(key, ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="opt in getEnumOptions(key)" :key="String(opt.value)" :value="opt.value">
            {{ enumLabel(key, opt.value) }}
          </option>
        </select>

        <!-- 颜色选择器 -->
        <div v-else-if="getPropType(key, value) === 'color'" class="vcl-color-input">
          <input
            type="color"
            :value="value"
            class="vcl-color-picker"
            @input="onPropChange(key, ($event.target as HTMLInputElement).value)"
          />
          <input
            type="text"
            :value="value"
            class="vcl-color-text"
            @input="onPropChange(key, ($event.target as HTMLInputElement).value)"
          />
        </div>

        <!-- 数组结构化编辑器入口 -->
        <button
          v-else-if="getPropType(key, value) === 'array-editor'"
          class="vcl-json-btn"
          @click="openArrayEditor(key)"
        >
          📝 {{ formatLabel(key) }} ({{ t('property.clickToEdit') }})
        </button>

        <!-- JSON 编辑器入口 -->
        <button
          v-else-if="getPropType(key, value) === 'json'"
          class="vcl-json-btn"
          @click="openJsonEditor(key)"
        >
          📝 {{ formatLabel(key) }} ({{ t('property.clickToEdit') }})
        </button>

        <!-- 多行文本 -->
        <textarea
          v-else-if="getPropType(key, value) === 'textarea'"
          class="vcl-textarea-field"
          :value="value"
          rows="2"
          @input="onPropChange(key, ($event.target as HTMLTextAreaElement).value)"
        />

        <!-- 数字 -->
        <input
          v-else-if="getPropType(key, value) === 'number'"
          type="number"
          class="vcl-input-field"
          :value="value"
          @input="onPropChange(key, Number(($event.target as HTMLInputElement).value))"
        />

        <!-- 默认文本 -->
        <input
          v-else
          type="text"
          class="vcl-input-field"
          :value="value"
          @input="onPropChange(key, ($event.target as HTMLInputElement).value)"
        />
      </div>

      <!-- 事件绑定区 -->
      <div class="vcl-property-panel__section">
        <div class="vcl-property-panel__section-title">{{ t('property.events') }}</div>
        <div v-for="(evt, idx) in editEvents" :key="idx" class="vcl-event-entry">
          <input
            type="text"
            class="vcl-input-field vcl-event-input"
            :placeholder="t('property.eventNamePh')"
            :value="evt.name"
            @input="evt.name = ($event.target as HTMLInputElement).value; emitEvents()"
          />
          <input
            type="text"
            class="vcl-input-field vcl-event-input"
            :placeholder="t('property.eventHandlerPh')"
            :value="evt.handler"
            @input="evt.handler = ($event.target as HTMLInputElement).value; emitEvents()"
          />
          <button class="vcl-event__remove" :aria-label="t('common.delete')" @click="removeEvent(idx)">✕</button>
        </div>
        <button class="vcl-event__add" @click="addEvent">{{ t('property.addEvent') }}</button>
      </div>

      <!-- 数据绑定区 -->
      <div class="vcl-property-panel__section">
        <div class="vcl-property-panel__section-title">{{ t('property.bindings') }}</div>
        <div v-for="(b, idx) in editBindings" :key="idx" class="vcl-binding-entry">
          <select
            class="vcl-input-field vcl-binding-select"
            v-model="b.prop"
            @change="emitBindings"
          >
            <option value="">{{ t('property.selectProp') }}</option>
            <option v-for="k in propKeys" :key="k" :value="k">{{ k }}</option>
          </select>
          <input
            type="text"
            class="vcl-input-field vcl-binding-path"
            v-model="b.path"
            :placeholder="t('property.bindingPathPh')"
            @input="emitBindings"
          />
          <button class="vcl-event__remove" :aria-label="t('common.delete')" @click="removeBinding(idx)">✕</button>
        </div>
        <button class="vcl-event__add" @click="addBinding">{{ t('property.addBinding') }}</button>
      </div>

      <!-- JSON 编辑弹窗 -->
      <div
        v-if="jsonEditMode"
        class="vcl-json-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vcl-json-title"
        data-vcl-modal
      >
        <div class="vcl-json-modal__header">
          <span id="vcl-json-title">{{ formatLabel(jsonEditMode) }}</span>
          <button class="vcl-json-modal__close" :aria-label="t('common.close')" @click="cancelJson">×</button>
        </div>
        <textarea class="vcl-json-modal__textarea" v-model="jsonInput" />
        <div class="vcl-json-modal__footer">
          <button class="vcl-json-btn vcl-json-btn--default" @click="cancelJson">{{ t('common.cancel') }}</button>
          <button class="vcl-json-btn vcl-json-btn--primary" @click="saveJson">{{ t('common.save') }}</button>
        </div>
      </div>

      <!-- 数组结构化编辑弹窗 -->
      <ArrayEditor
        v-if="arrayEditorOpen && arrayEditorKey && arrayEditorKey in arraySchemas"
        :model-value="editProps[arrayEditorKey]"
        :schema="arraySchemas[arrayEditorKey]"
        :title="t('property.array.' + arrayEditorKey, arraySchemas[arrayEditorKey].label)"
        @update:model-value="onArrayEditorSave"
        @close="arrayEditorOpen = false"
      />
    </div>
  </div>
</template>

<style scoped>
.vcl-property-panel {
  width: 280px;
  background: var(--vcl-bg-base);
  border-left: 1px solid #e4e7ed;
  overflow-y: auto;
  flex-shrink: 0;
}
.vcl-property-panel__title {
  padding: 16px;
  font-size: 15px;
  font-weight: 600;
  color: var(--vcl-text-primary);
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-property-panel__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--vcl-text-placeholder);
  font-size: 14px;
}
.vcl-property-panel__content {
  padding: 12px;
}
.vcl-property-panel__header {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  background: var(--vcl-fill-light);
  border-radius: 4px;
  margin-bottom: 12px;
  font-size: 12px;
}
.vcl-property-panel__type {
  font-weight: 600;
  color: var(--vcl-color-primary);
}
.vcl-property-panel__id {
  color: var(--vcl-text-secondary);
  font-family: monospace;
}
.vcl-property-panel__field {
  margin-bottom: 12px;
}
.vcl-property-panel__field-label {
  display: block;
  font-size: 12px;
  color: var(--vcl-text-regular);
  margin-bottom: 4px;
}
.vcl-input-field {
  width: 100%;
  height: 28px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  color: var(--vcl-text-regular);
  box-sizing: border-box;
}
.vcl-input-field:focus,
.vcl-select-field:focus,
.vcl-textarea-field:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-select-field {
  width: 100%;
  height: 28px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 6px;
  font-size: 13px;
  color: var(--vcl-text-regular);
  background: var(--vcl-bg-base);
  box-sizing: border-box;
}
.vcl-textarea-field {
  width: 100%;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 6px 8px;
  font-size: 13px;
  color: var(--vcl-text-regular);
  resize: vertical;
  font-family: inherit;
  box-sizing: border-box;
}
.vcl-color-input {
  display: flex;
  gap: 6px;
  align-items: center;
}
.vcl-color-picker {
  width: 32px;
  height: 28px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 2px;
  cursor: pointer;
  flex-shrink: 0;
}
.vcl-color-text {
  flex: 1;
  height: 28px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  color: var(--vcl-text-regular);
}
.vcl-json-btn {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-fill);
  color: var(--vcl-text-regular);
  font-size: 12px;
  cursor: pointer;
  text-align: left;
}
.vcl-json-btn:hover {
  border-color: var(--vcl-color-primary);
  color: var(--vcl-color-primary);
}
.vcl-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 12px;
}
.vcl-switch input { display: none; }
.vcl-switch__dot {
  width: 32px;
  height: 16px;
  background: var(--vcl-border-base);
  border-radius: 8px;
  position: relative;
  transition: background 0.2s;
}
.vcl-switch input:checked + .vcl-switch__dot { background: var(--vcl-color-primary); }
.vcl-switch__dot::after {
  content: '';
  position: absolute;
  width: 14px;
  height: 14px;
  background: var(--vcl-bg-base);
  border-radius: 50%;
  top: 1px;
  left: 1px;
  transition: left 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}
.vcl-switch input:checked + .vcl-switch__dot::after { left: 17px; }

/* JSON 编辑弹窗 */
.vcl-json-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--vcl-bg-base);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  width: 500px;
  max-width: 92vw;
  z-index: 1000;
  display: flex;
  flex-direction: column;
}
.vcl-json-modal__header {
  display: flex;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--vcl-border-light);
  font-size: 14px;
  font-weight: 600;
}
.vcl-json-modal__close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-json-modal__textarea {
  width: 100%;
  min-height: 200px;
  padding: 12px;
  border: none;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  resize: vertical;
  box-sizing: border-box;
}
.vcl-json-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}
.vcl-json-btn--default {
  padding: 6px 16px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-bg-base);
  cursor: pointer;
  color: var(--vcl-text-regular);
}
.vcl-json-btn--primary {
  padding: 6px 16px;
  border: none;
  border-radius: 4px;
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  cursor: pointer;
}

/* 事件绑定区 */
.vcl-property-panel__section {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--vcl-border-light);
}
.vcl-property-panel__section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--vcl-text-primary);
  margin-bottom: 8px;
}
.vcl-event-entry {
  display: flex;
  gap: 4px;
  align-items: center;
  margin-bottom: 6px;
}
.vcl-event-input {
  height: 26px !important;
  font-size: 12px !important;
}
.vcl-event__remove {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: var(--vcl-danger-bg);
  color: var(--vcl-color-danger);
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.vcl-event__remove:hover {
  background: var(--vcl-color-danger);
  color: var(--vcl-color-on-accent);
}
.vcl-event__add {
  width: 100%;
  padding: 4px 8px;
  border: 1px dashed var(--vcl-border-base);
  border-radius: 4px;
  background: transparent;
  color: var(--vcl-color-primary);
  font-size: 12px;
  cursor: pointer;
  margin-top: 4px;
}
.vcl-event__add:hover {
  border-color: var(--vcl-color-primary);
  background: var(--vcl-primary-tint);
}

/* 数据绑定 */
.vcl-binding-entry {
  display: flex;
  gap: 4px;
  align-items: center;
  margin-bottom: 6px;
}
.vcl-binding-select {
  width: 90px;
  flex-shrink: 0;
}
.vcl-binding-path {
  flex: 1;
}

@media (max-width: 1100px) {
  .vcl-property-panel {
    width: 240px;
  }
}
</style>
