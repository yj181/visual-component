<script setup lang="ts">
/**
 * 画布组件 - 渲染 Schema 树，支持选中、删除、拖拽排序、物料拖入、缩放、右键菜单
 */
import type { SchemaNode } from '@vcl/renderer'
import TreeNode from './TreeNode.vue'
import ContextMenuItem from './ContextMenuItem.vue'
import { ref, computed } from 'vue'
import { useI18n } from './i18n'

const { t } = useI18n()

interface Props {
  schema: SchemaNode | null
  selectedId: string | null
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'select', id: string | null): void
  (e: 'delete', id: string): void
  (e: 'move', fromId: string, toId: string): void
  (e: 'add-from-material', type: string): void
  (e: 'copy', id: string): void
  (e: 'paste'): void
  (e: 'duplicate', id: string): void
  (e: 'move-up', id: string): void
  (e: 'move-down', id: string): void
}>()

const dragOverId = ref<string | null>(null)
const zoom = ref(100)
const contextMenu = ref<{ x: number; y: number; nodeId: string } | null>(null)

function isMaterialDrag(e: DragEvent): boolean {
  const text = e.dataTransfer?.getData('text/plain')
  return !!text
}

function onCanvasDragOver(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()
  e.dataTransfer!.dropEffect = 'copy'
}

function onCanvasDrop(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()

  if (isMaterialDrag(e)) {
    const componentType = e.dataTransfer!.getData('text/plain')
    if (componentType) {
      emit('add-from-material', componentType)
    }
    return
  }

  const dragId = e.dataTransfer?.getData('dragId')
  if (dragId) {
    emit('move', dragId, '')
  }
}

function onNodeDragStart(e: DragEvent, id: string) {
  e.dataTransfer!.setData('dragId', id)
  e.dataTransfer!.effectAllowed = 'move'
}

function onNodeDragOver(e: DragEvent, id: string) {
  e.preventDefault()
  e.stopPropagation()
  e.dataTransfer!.dropEffect = 'move'
  dragOverId.value = id
}

function onNodeDragLeave() {
  dragOverId.value = null
}

function onNodeDrop(e: DragEvent, targetId: string) {
  e.preventDefault()
  e.stopPropagation()

  if (isMaterialDrag(e)) {
    const componentType = e.dataTransfer!.getData('text/plain')
    if (componentType) {
      emit('add-from-material', componentType)
      dragOverId.value = null
      return
    }
  }

  const dragId = e.dataTransfer?.getData('dragId')
  if (dragId && dragId !== targetId) {
    emit('move', dragId, targetId)
  }
  dragOverId.value = null
}

function handleNodeClick(id: string) {
  emit('select', id)
}

function zoomIn() {
  zoom.value = Math.min(200, zoom.value + 10)
}

function zoomOut() {
  zoom.value = Math.max(50, zoom.value - 10)
}

function zoomReset() {
  zoom.value = 100
}

function openContextMenu(e: MouseEvent, nodeId: string) {
  e.preventDefault()
  contextMenu.value = { x: e.clientX, y: e.clientY, nodeId }
}

function closeContextMenu() {
  contextMenu.value = null
}

function getMenuItems(nodeId: string) {
  return [
    { label: t('canvas.ctxCopy'), icon: '📋', action: () => emit('copy', nodeId) },
    { label: t('canvas.ctxDuplicate'), icon: '📑', action: () => emit('duplicate', nodeId) },
    { label: t('canvas.ctxDelete'), icon: '🗑️', action: () => emit('delete', nodeId) },
  ]
}
</script>

<template>
  <div class="vcl-canvas-wrapper" @click="closeContextMenu">
    <div class="vcl-canvas__zoom-controls">
      <button class="vcl-canvas__zoom-btn" @click="zoomOut">−</button>
      <span class="vcl-canvas__zoom-value" @click="zoomReset">{{ zoom }}%</span>
      <button class="vcl-canvas__zoom-btn" @click="zoomIn">+</button>
    </div>
    <div
      class="vcl-canvas"
      :style="{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }"
      @click="emit('select', null)"
      @dragover.prevent.stop="onCanvasDragOver($event)"
      @drop.stop="onCanvasDrop($event)"
    >
      <!-- 空画布提示 -->
      <div
        v-if="!schema"
        class="vcl-canvas__empty"
        @dragover.stop.prevent
        @drop.stop="onCanvasDrop($event)"
      >
        <div class="vcl-canvas__empty-icon">📋</div>
        <p>{{ t('canvas.emptyHint') }}</p>
      </div>

    <!-- 渲染 Schema 树 -->
    <TreeNode
      v-else
      :node="schema"
      :selected-id="selectedId"
      :drag-over-id="dragOverId"
      @select="handleNodeClick"
      @delete="(id: string) => emit('delete', id)"
      @move="(from: string, to: string) => emit('move', from, to)"
      @add-from-material="(type: string) => emit('add-from-material', type)"
      @drag-start="onNodeDragStart"
      @drag-over="onNodeDragOver"
      @drag-leave="onNodeDragLeave"
      @drop="onNodeDrop"
      @context-menu="openContextMenu"
    />

    <!-- 右键菜单 -->
    <ContextMenuItem
      v-if="contextMenu"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :items="getMenuItems(contextMenu.nodeId)"
      @close="closeContextMenu"
    />
  </div>
  </div>
</template>

<style scoped>
.vcl-canvas-wrapper {
  flex: 1;
  position: relative;
  overflow: auto;
  background: var(--vcl-fill-light);
  background-image:
    linear-gradient(to right, #eee 1px, transparent 1px),
    linear-gradient(to bottom, #eee 1px, transparent 1px);
  background-size: 20px 20px;
}
.vcl-canvas__zoom-controls {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--vcl-bg-base);
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 4px;
  z-index: 100;
}
.vcl-canvas__zoom-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  color: var(--vcl-text-regular);
  display: flex;
  align-items: center;
  justify-content: center;
}
.vcl-canvas__zoom-btn:hover {
  background: var(--vcl-primary-tint);
  color: var(--vcl-color-primary);
}
.vcl-canvas__zoom-value {
  padding: 0 8px;
  font-size: 12px;
  color: var(--vcl-text-secondary);
  cursor: pointer;
  min-width: 40px;
  text-align: center;
}
.vcl-canvas {
  background: var(--vcl-fill-light);
  min-height: 400px;
  transition: transform 0.2s;
}
.vcl-canvas__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 400px;
  color: var(--vcl-text-placeholder);
}
.vcl-canvas__empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}
</style>
