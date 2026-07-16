<script setup lang="ts">
/**
 * 页面管理面板 — 多页面切换 / 新增 / 重命名 / 删除
 */
import { ref } from 'vue'
import type { SchemaNode } from '@vcl/renderer'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

interface VclPage {
  id: string
  name: string
  schema: SchemaNode | null
}

interface Props {
  pages: VclPage[]
  activeId: string
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'switch', id: string): void
  (e: 'add'): void
  (e: 'rename', id: string, name: string): void
  (e: 'remove', id: string): void
  (e: 'close'): void
}>()

const editingId = ref<string | null>(null)
const editingName = ref('')

const open = ref(true)
useModalA11y(open, () => emit('close'))

// v-focus 指令：进入重命名时自动聚焦并选中
const vFocus = {
  mounted(el: HTMLInputElement) {
    el.focus()
    el.select()
  },
}

function startRename(p: VclPage) {
  editingId.value = p.id
  editingName.value = p.name
}
function commitRename() {
  if (editingId.value) {
    emit('rename', editingId.value, editingName.value.trim())
  }
  editingId.value = null
}
</script>

<template>
  <div
    class="vcl-pm-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vcl-pm-title"
    data-vcl-modal
    @click.self="emit('close')"
  >
    <div class="vcl-pm-modal">
      <div class="vcl-pm-modal__header">
        <h3 id="vcl-pm-title">{{ t('pageManager.title') }}</h3>
        <button class="vcl-pm-modal__close" :aria-label="t('common.close')" @click="emit('close')">×</button>
      </div>
      <div class="vcl-pm-modal__body">
        <div
          v-for="p in pages"
          :key="p.id"
          class="vcl-pm-row"
          :class="{ 'vcl-pm-row--active': p.id === activeId }"
          @click="emit('switch', p.id)"
        >
          <span v-if="editingId !== p.id" class="vcl-pm-row__name">{{ p.name }}</span>
          <input
            v-else
            v-model="editingName"
            class="vcl-pm-row__input"
            @click.stop
            @keydown.enter="commitRename"
            @blur="commitRename"
            v-focus
          />
          <span v-if="editingId !== p.id" class="vcl-pm-row__actions">
            <button class="vcl-pm-icon" :title="t('pageManager.rename')" @click.stop="startRename(p)">✎</button>
            <button
              class="vcl-pm-icon vcl-pm-icon--danger"
              :title="t('pageManager.delete')"
              :disabled="pages.length <= 1"
              @click.stop="emit('remove', p.id)"
            >🗑</button>
          </span>
        </div>
      </div>
      <div class="vcl-pm-modal__footer">
        <button class="vcl-pm-btn vcl-pm-btn--primary" @click="emit('add')">{{ t('pageManager.newPage') }}</button>
        <button class="vcl-pm-btn vcl-pm-btn--default" @click="emit('close')">{{ t('common.close') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-pm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
}
.vcl-pm-modal {
  background: var(--vcl-bg-base);
  border-radius: 10px;
  width: 460px;
  max-width: 92vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}
.vcl-pm-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-pm-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-pm-modal__close {
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  line-height: 1;
}
.vcl-pm-modal__body {
  padding: 12px;
  overflow-y: auto;
  flex: 1;
}
.vcl-pm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid transparent;
}
.vcl-pm-row:hover {
  background: var(--vcl-fill);
}
.vcl-pm-row--active {
  background: var(--vcl-primary-tint);
  border-color: var(--vcl-color-primary);
}
.vcl-pm-row__name {
  font-size: 14px;
  color: var(--vcl-text-primary);
}
.vcl-pm-row__input {
  flex: 1;
  height: 30px;
  border: 1px solid var(--vcl-color-primary);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 14px;
  background: var(--vcl-bg-base);
  color: var(--vcl-text-primary);
}
.vcl-pm-row__actions {
  display: flex;
  gap: 4px;
}
.vcl-pm-icon {
  width: 26px;
  height: 26px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
  font-size: 14px;
}
.vcl-pm-icon:hover {
  background: var(--vcl-bg-base);
}
.vcl-pm-icon--danger:hover {
  color: var(--vcl-color-danger);
}
.vcl-pm-icon:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.vcl-pm-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}
.vcl-pm-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}
.vcl-pm-btn--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border: 1px solid var(--vcl-color-primary);
}
.vcl-pm-btn--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  border: 1px solid var(--vcl-border-base);
}
</style>
