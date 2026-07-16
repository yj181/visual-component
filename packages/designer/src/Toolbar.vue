<script setup lang="ts">
/**
 * 顶部工具栏 — 导出/导入 JSON、预览、清空、保存状态
 */
import type { SchemaNode } from '@vcl/renderer'
import { ref, computed } from 'vue'
import { useI18n, setLocale, locale, localeOptions } from './i18n'
import type { Locale } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

function onLocaleChange(e: Event) {
  setLocale((e.target as HTMLSelectElement).value as Locale)
}

interface Props {
  schema: SchemaNode | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'clear'): void
  (e: 'preview'): void
  (e: 'import', schema: SchemaNode): void
  (e: 'templates'): void
  (e: 'undo'): void
  (e: 'redo'): void
  (e: 'generate-code'): void
  (e: 'toggle-tree'): void
  (e: 'shortcuts'): void
  (e: 'export-html'): void
  (e: 'page-settings'): void
  (e: 'import-url'): void
  (e: 'ai'): void
  (e: 'state'): void
  (e: 'pages'): void
  (e: 'custom'): void
}>()

const showExport = ref(false)
const showImport = ref(false)
const importText = ref('')
const importError = ref('')

useModalA11y(showExport, () => (showExport.value = false))
useModalA11y(showImport, () => (showImport.value = false))

const jsonText = computed(() => JSON.stringify(props.schema, null, 2))

const nodeCount = computed(() => {
  if (!props.schema) return 0
  return countNodes(props.schema)
})

function countNodes(node: SchemaNode): number {
  let count = 1
  if (node.children) {
    for (const child of node.children) {
      count += countNodes(child)
    }
  }
  return count
}

function copyJson() {
  navigator.clipboard.writeText(jsonText.value)
}

function downloadJson() {
  const blob = new Blob([jsonText.value], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'page-schema.json'
  a.click()
  URL.revokeObjectURL(url)
}

function openImport() {
  importText.value = ''
  importError.value = ''
  showImport.value = true
}

function doImport() {
  try {
    const schema = JSON.parse(importText.value)
    if (!schema.id || !schema.type) {
      importError.value = t('toolbar.errIdType')
      return
    }
    emit('import', schema)
    showImport.value = false
  } catch (e: any) {
    importError.value = t('toolbar.errJsonParse', { msg: e.message })
  }
}
</script>

<template>
  <div class="vcl-toolbar">
    <div class="vcl-toolbar__left">
      <span class="vcl-toolbar__logo">🧩 {{ t('toolbar.logo') }}</span>
      <select
        class="vcl-toolbar__lang"
        :value="locale"
        :aria-label="'language'"
        @change="onLocaleChange"
      >
        <option v-for="opt in localeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
    </div>
    <div class="vcl-toolbar__center">
      <span class="vcl-toolbar__status">
        {{ t('toolbar.nodeCount') }}: {{ nodeCount }}
      </span>
    </div>
    <div class="vcl-toolbar__right">
      <button class="vcl-toolbar__btn" :title="t('toolbar.undo') + ' Ctrl+Z'" @click="$emit('undo')">
        ↩ <span class="vcl-toolbar__btn-text">{{ t('toolbar.undo') }}</span>
      </button>
      <button class="vcl-toolbar__btn" :title="t('toolbar.redo') + ' Ctrl+Y'" @click="$emit('redo')">
        ↪ <span class="vcl-toolbar__btn-text">{{ t('toolbar.redo') }}</span>
      </button>
      <div class="vcl-toolbar__separator" />
      <button class="vcl-toolbar__btn vcl-toolbar__btn--ai" @click="$emit('ai')">
        ✨ <span class="vcl-toolbar__btn-text">{{ t('toolbar.ai') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('state')">
        🗂️ <span class="vcl-toolbar__btn-text">{{ t('toolbar.state') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('pages')">
        📄 <span class="vcl-toolbar__btn-text">{{ t('toolbar.pages') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('custom')">
        🧩 <span class="vcl-toolbar__btn-text">{{ t('toolbar.custom') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('toggle-tree')">
        🌳 <span class="vcl-toolbar__btn-text">{{ t('toolbar.tree') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('page-settings')">
        ⚙️ <span class="vcl-toolbar__btn-text">{{ t('toolbar.pageSettings') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('shortcuts')">
        ⌨️ <span class="vcl-toolbar__btn-text">{{ t('toolbar.shortcuts') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('templates')">
        📐 <span class="vcl-toolbar__btn-text">{{ t('toolbar.templates') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('generate-code')">
        💻 <span class="vcl-toolbar__btn-text">{{ t('toolbar.code') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="$emit('preview')">
        👁 <span class="vcl-toolbar__btn-text">{{ t('toolbar.preview') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="showExport = true">
        📤 <span class="vcl-toolbar__btn-text">{{ t('toolbar.export') }}</span>
      </button>
      <button class="vcl-toolbar__btn" @click="openImport">
        📥 <span class="vcl-toolbar__btn-text">{{ t('toolbar.import') }}</span>
      </button>
      <button class="vcl-toolbar__btn vcl-toolbar__btn--danger" @click="$emit('clear')">
        🗑 <span class="vcl-toolbar__btn-text">{{ t('toolbar.clear') }}</span>
      </button>
    </div>

    <!-- 导出弹窗 -->
    <div
      v-if="showExport"
      class="vcl-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vcl-export-title"
      data-vcl-modal
      @click.self="showExport = false"
    >
      <div class="vcl-modal__content">
        <div class="vcl-modal__header">
          <h3 id="vcl-export-title">{{ t('toolbar.exportTitle') }}</h3>
          <button class="vcl-modal__close" :aria-label="t('common.close')" @click="showExport = false">×</button>
        </div>
        <div class="vcl-modal__body">
          <pre class="vcl-modal__code">{{ jsonText }}</pre>
        </div>
        <div class="vcl-modal__footer">
          <button class="vcl-toolbar__btn" @click="copyJson">📋 {{ t('common.copy') }}</button>
          <button class="vcl-toolbar__btn" @click="downloadJson">💾 {{ t('toolbar.downloadJson') }}</button>
          <button class="vcl-toolbar__btn" @click="$emit('export-html')">🌐 {{ t('toolbar.exportHtml') }}</button>
          <button class="vcl-toolbar__btn" @click="showExport = false">{{ t('common.close') }}</button>
        </div>
      </div>
    </div>

    <!-- 导入弹窗 -->
    <div
      v-if="showImport"
      class="vcl-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vcl-import-title"
      data-vcl-modal
      @click.self="showImport = false"
    >
      <div class="vcl-modal__content vcl-modal__content--import">
        <div class="vcl-modal__header">
          <h3 id="vcl-import-title">{{ t('toolbar.importTitle') }}</h3>
          <button class="vcl-modal__close" :aria-label="t('common.close')" @click="showImport = false">×</button>
        </div>
        <div class="vcl-modal__body">
          <div class="vcl-import-url-row">
            <input
              type="text"
              class="vcl-import-url-input"
              :placeholder="t('toolbar.importUrlPh')"
              @keydown.enter="$emit('import-url')"
            />
            <button class="vcl-toolbar__btn" @click="$emit('import-url')">{{ t('common.load') }}</button>
          </div>
          <div class="vcl-import-divider">{{ t('toolbar.orPaste') }}</div>
          <textarea
            class="vcl-import-textarea"
            v-model="importText"
            :placeholder="t('toolbar.pastePh')"
          />
          <div v-if="importError" class="vcl-import-error">{{ importError }}</div>
        </div>
        <div class="vcl-modal__footer">
          <button class="vcl-toolbar__btn" @click="showImport = false">{{ t('common.cancel') }}</button>
          <button class="vcl-toolbar__btn" style="border-color: #409eff; color: #409eff" @click="doImport">
            {{ t('toolbar.importBtn') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 16px;
  background: var(--vcl-bg-base);
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}
.vcl-toolbar__logo {
  font-size: 15px;
  font-weight: 700;
  color: var(--vcl-text-primary);
}
.vcl-toolbar__lang {
  height: 28px;
  margin-left: 12px;
  padding: 0 8px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  font-size: 12px;
  cursor: pointer;
}
.vcl-toolbar__lang:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-toolbar__status {
  font-size: 13px;
  color: var(--vcl-text-secondary);
}
.vcl-toolbar__right {
  display: flex;
  gap: 8px;
  align-items: center;
}
.vcl-toolbar__separator {
  width: 1px;
  height: 20px;
  background: #e4e7ed;
}
.vcl-toolbar__btn {
  padding: 6px 12px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}
.vcl-toolbar__btn:hover {
  border-color: var(--vcl-color-primary);
  color: var(--vcl-color-primary);
}
.vcl-toolbar__btn--danger:hover {
  border-color: var(--vcl-color-danger);
  color: var(--vcl-color-danger);
}
.vcl-toolbar__btn--ai {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: var(--vcl-color-on-accent);
  border-color: transparent;
  font-weight: 600;
}
.vcl-toolbar__btn--ai:hover {
  color: var(--vcl-color-on-accent);
  opacity: 0.92;
}

/* Modal */
.vcl-modal {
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
.vcl-modal__content {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  width: 700px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.vcl-modal__content--import {
  width: 500px;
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
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}
.vcl-modal__code {
  background: var(--vcl-fill-light);
  padding: 16px;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.5;
  overflow-x: auto;
  max-height: 50vh;
  color: var(--vcl-text-primary);
  white-space: pre-wrap;
  word-break: break-all;
}
.vcl-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}
.vcl-import-divider {
  text-align: center;
  font-size: 12px;
  color: var(--vcl-text-placeholder);
  margin: 12px 0;
}
.vcl-import-url-row {
  display: flex;
  gap: 8px;
}
.vcl-import-url-input {
  flex: 1;
  height: 32px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  box-sizing: border-box;
}
.vcl-import-url-input:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-import-textarea {
  width: 100%;
  min-height: 250px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 12px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  resize: vertical;
  box-sizing: border-box;
}
.vcl-import-textarea:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-import-error {
  color: var(--vcl-color-danger);
  font-size: 13px;
  margin-top: 8px;
}

/* 响应式：窄屏只显图标、隐藏状态、溢出兜底 */
@media (max-width: 1280px) {
  .vcl-toolbar__btn-text {
    display: none;
  }
  .vcl-toolbar__btn {
    padding: 6px 8px;
  }
}
@media (max-width: 1024px) {
  .vcl-toolbar__status {
    display: none;
  }
  .vcl-toolbar__right {
    overflow-x: auto;
    flex-wrap: nowrap;
  }
}
</style>
