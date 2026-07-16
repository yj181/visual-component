<script setup lang="ts">
/**
 * TreeNode - 递归渲染单个 Schema 节点
 * 支持选中、删除、拖拽排序
 */
import type { SchemaNode } from '@vcl/renderer'
import { DynamicRenderer } from '@vcl/renderer'

interface Props {
  node: SchemaNode
  selectedId: string | null
  dragOverId: string | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'select', id: string): void
  (e: 'delete', id: string): void
  (e: 'move', fromId: string, toId: string): void
  (e: 'add-from-material', type: string): void
  (e: 'drag-start', ev: DragEvent, id: string): void
  (e: 'drag-over', ev: DragEvent, id: string): void
  (e: 'drag-leave'): void
  (e: 'drop', ev: DragEvent, id: string): void
  (e: 'context-menu', ev: MouseEvent, id: string): void
}>()

function onDragStart(e: DragEvent) {
  emit('drag-start', e, props.node.id)
}

function onDragOver(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()
  e.dataTransfer!.dropEffect = 'move'
  emit('drag-over', e, props.node.id)
}

function onDragLeave() {
  emit('drag-leave')
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()
  emit('drop', e, props.node.id)
}

function onClick(e: Event) {
  e.stopPropagation()
  emit('select', props.node.id)
}

function onDelete(e: Event) {
  e.stopPropagation()
  emit('delete', props.node.id)
}
</script>

<template>
  <div
    class="vcl-canvas__node"
    :class="{
      'vcl-canvas__node--selected': selectedId === node.id,
      'vcl-canvas__node--drag-over': dragOverId === node.id,
    }"
    draggable
    @dragstart="onDragStart"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
    @click="onClick"
    @contextmenu.prevent="emit('context-menu', $event, props.node.id)"
  >
    <!-- 选中指示条 -->
    <div v-if="selectedId === node.id" class="vcl-canvas__indicator">
      <span class="vcl-canvas__badge">{{ node.type }}</span>
      <button class="vcl-canvas__delete" @click="onDelete">×
      </button>
    </div>

    <!-- 渲染组件本身 -->
    <DynamicRenderer
      :schema="node"
      @node-click="(node: SchemaNode) => emit('select', node.id)"
    />

    <!-- 递归子节点 -->
    <TreeNode
      v-for="child in node.children"
      :key="child.id"
      :node="child"
      :selected-id="selectedId"
      :drag-over-id="dragOverId"
      @select="(id: string) => emit('select', id)"
      @delete="(id: string) => emit('delete', id)"
      @move="(from: string, to: string) => emit('move', from, to)"
      @add-from-material="(type: string) => emit('add-from-material', type)"
      @drag-start="(ev: DragEvent, id: string) => emit('drag-start', ev, id)"
      @drag-over="(ev: DragEvent, id: string) => emit('drag-over', ev, id)"
      @drag-leave="emit('drag-leave')"
      @drop="(ev: DragEvent, id: string) => emit('drop', ev, id)"
    />
  </div>
</template>

<style scoped>
.vcl-canvas__node {
  position: relative;
  transition: outline-color 0.15s;
  outline: 1px solid transparent;
  outline-offset: -1px;
}
.vcl-canvas__node:hover {
  outline-color: var(--vcl-border-base);
}
.vcl-canvas__node--selected {
  outline: 2px solid var(--vcl-color-primary) !important;
}
.vcl-canvas__node--drag-over {
  outline: 2px dashed var(--vcl-color-success) !important;
}
.vcl-canvas__indicator {
  position: absolute;
  top: -24px;
  left: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 10;
}
.vcl-canvas__badge {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 3px;
  line-height: 1.4;
}
.vcl-canvas__delete {
  background: var(--vcl-color-danger);
  color: var(--vcl-color-on-accent);
  border: none;
  width: 20px;
  height: 20px;
  border-radius: 3px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
.vcl-canvas__delete:hover {
  background: #f04040;
}
</style>
