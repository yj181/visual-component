<script setup lang="ts">
/**
 * AI 面板 — 自然语言生成 / 改写页面
 *
 * 两种模式：
 * - generate：按需求生成组件，追加到画布根部
 * - rewrite：基于当前选中子树改写，替换选中节点
 *
 * 生成结果先预览（DynamicRenderer 渲染候选），用户确认后再"应用"落盘，
 * 避免直接污染画布。应用动作交由 Designer 的 onApplyAI 处理（享撤销重做）。
 */
import { ref, computed } from 'vue'
import type { SchemaNode } from '@vcl/renderer'
import { DynamicRenderer } from '@vcl/renderer'
import { generatePage, rewriteNode } from './ai/agent'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

interface Props {
  selectedNode: SchemaNode | null
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'apply', nodes: SchemaNode[], mode: 'generate' | 'rewrite'): void
  (e: 'close'): void
}>()

const mode = ref<'generate' | 'rewrite'>('generate')

// 组件存在即打开；卸载时 composable 自动还原焦点
const open = ref(true)
useModalA11y(open, () => emit('close'))
const instruction = ref('')
const loading = ref(false)
const error = ref('')
const candidates = ref<SchemaNode[] | null>(null)

const canRewrite = computed(() => !!props.selectedNode)

const modeHint = computed(() =>
  mode.value === 'rewrite'
    ? props.selectedNode
      ? t('ai.hintRewriteSelected', { type: props.selectedNode.type })
      : t('ai.hintRewriteNoSelect')
    : t('ai.hintGenerate'),
)

/** 预览用 schema：多个顶层节点包进一个临时 VContainer */
const previewSchema = computed<SchemaNode | null>(() => {
  if (!candidates.value || !candidates.value.length) return null
  if (candidates.value.length === 1) return candidates.value[0]
  return {
    id: 'ai-preview-root',
    type: 'VContainer',
    props: { direction: 'column', gap: '12px', padding: '16px' },
    children: candidates.value,
  }
})

function switchMode(m: 'generate' | 'rewrite') {
  mode.value = m
  error.value = ''
}

async function onGenerate() {
  if (!instruction.value.trim()) {
    error.value = t('ai.errEmpty')
    return
  }
  if (mode.value === 'rewrite' && !props.selectedNode) {
    error.value = t('ai.errSelectFirst')
    return
  }
  loading.value = true
  error.value = ''
  candidates.value = null
  try {
    candidates.value =
      mode.value === 'generate'
        ? await generatePage(instruction.value)
        : await rewriteNode(instruction.value, props.selectedNode!)
    if (!candidates.value.length) error.value = t('ai.errNoResult')
  } catch (e: any) {
    error.value = e?.message || t('ai.errFail')
  } finally {
    loading.value = false
  }
}

function onApply() {
  if (candidates.value && candidates.value.length) {
    emit('apply', candidates.value, mode.value)
  }
  emit('close')
}
</script>

<template>
  <div
    class="vcl-ai-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vcl-ai-title"
    data-vcl-modal
    @click.self="emit('close')"
  >
    <div class="vcl-ai-modal">
      <div class="vcl-ai-modal__header">
        <h3 id="vcl-ai-title">{{ t('ai.title') }}</h3>
        <button class="vcl-ai-modal__close" :aria-label="t('common.close')" @click="emit('close')">×</button>
      </div>

      <div class="vcl-ai-modal__body">
        <!-- 模式切换 -->
        <div class="vcl-ai-modes">
          <button
            class="vcl-ai-mode"
            :class="{ 'vcl-ai-mode--active': mode === 'generate' }"
            @click="switchMode('generate')"
          >{{ t('ai.modeGenerate') }}</button>
          <button
            class="vcl-ai-mode"
            :class="{ 'vcl-ai-mode--active': mode === 'rewrite' }"
            :disabled="!canRewrite"
            @click="switchMode('rewrite')"
          >{{ t('ai.modeRewrite') }}</button>
        </div>
        <div class="vcl-ai-hint">{{ modeHint }}</div>

        <!-- 指令输入 -->
        <textarea
          v-model="instruction"
          class="vcl-ai-input"
          rows="3"
          :placeholder="mode === 'generate' ? t('ai.genPh') : t('ai.rewritePh')"
          @keydown.ctrl.enter="onGenerate"
          @keydown.meta.enter="onGenerate"
        />

        <div class="vcl-ai-actions">
          <button
            class="vcl-ai-btn vcl-ai-btn--primary"
            :disabled="loading"
            @click="onGenerate"
          >
            <span v-if="loading" class="vcl-ai-spinner" />
            {{ loading ? t('ai.generating') : t('ai.generate') }}
          </button>
          <span v-if="loading" class="vcl-ai-tip">{{ t('ai.tipFirst') }}</span>
        </div>

        <div v-if="error" class="vcl-ai-error">{{ error }}</div>

        <!-- 结果预览 -->
        <div v-if="candidates && candidates.length" class="vcl-ai-preview">
          <div class="vcl-ai-preview__title">{{ t('ai.preview', { n: candidates.length }) }}</div>
          <div class="vcl-ai-preview__frame">
            <DynamicRenderer v-if="previewSchema" :schema="previewSchema" />
          </div>
        </div>
      </div>

      <div class="vcl-ai-modal__footer">
        <button class="vcl-ai-btn vcl-ai-btn--default" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button
          class="vcl-ai-btn vcl-ai-btn--primary"
          :disabled="!candidates || !candidates.length"
          @click="onApply"
        >{{ t('ai.applyToCanvas') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-ai-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
}
.vcl-ai-modal {
  background: var(--vcl-bg-base);
  border-radius: 10px;
  width: 720px;
  max-width: 92vw;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}
.vcl-ai-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-ai-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-ai-modal__close {
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  line-height: 1;
}
.vcl-ai-modal__body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
}
.vcl-ai-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}

.vcl-ai-modes {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.vcl-ai-mode {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 6px;
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}
.vcl-ai-mode:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.vcl-ai-mode--active {
  border-color: var(--vcl-color-primary);
  color: var(--vcl-color-primary);
  background: var(--vcl-primary-tint);
}
.vcl-ai-hint {
  font-size: 12px;
  color: var(--vcl-text-secondary);
  margin-bottom: 12px;
}

.vcl-ai-input {
  width: 100%;
  border: 1px solid var(--vcl-border-base);
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 14px;
  color: var(--vcl-text-primary);
  resize: vertical;
  box-sizing: border-box;
  font-family: inherit;
}
.vcl-ai-input:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}

.vcl-ai-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
}
.vcl-ai-tip {
  font-size: 12px;
  color: var(--vcl-text-placeholder);
}

.vcl-ai-btn {
  padding: 8px 18px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  border: 1px solid transparent;
}
.vcl-ai-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.vcl-ai-btn--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border-color: var(--vcl-color-primary);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.vcl-ai-btn--primary:hover:not(:disabled) {
  background: var(--vcl-color-primary);
  border-color: var(--vcl-color-primary);
}
.vcl-ai-btn--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  border-color: var(--vcl-border-base);
}

.vcl-ai-spinner {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: var(--vcl-color-on-accent);
  border-radius: 50%;
  animation: vcl-ai-spin 0.7s linear infinite;
}
@keyframes vcl-ai-spin {
  to { transform: rotate(360deg); }
}

.vcl-ai-error {
  margin-top: 12px;
  padding: 8px 12px;
  background: var(--vcl-danger-bg);
  border: 1px solid #fbc4c4;
  border-radius: 6px;
  color: var(--vcl-color-danger);
  font-size: 13px;
}

.vcl-ai-preview {
  margin-top: 16px;
}
.vcl-ai-preview__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--vcl-text-primary);
  margin-bottom: 8px;
}
.vcl-ai-preview__frame {
  border: 1px solid var(--vcl-border-light);
  border-radius: 6px;
  padding: 16px;
  background: var(--vcl-fill);
  max-height: 320px;
  overflow: auto;
}
</style>
