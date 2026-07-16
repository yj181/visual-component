<script setup lang="ts">
/**
 * 节点树面板 — 展示 Schema 层级结构
 */
import type { SchemaNode } from '@vcl/renderer'
import { ref } from 'vue'

interface Props {
  node: SchemaNode
  selectedId: string | null
  depth?: number
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
})

const emit = defineEmits<{
  (e: 'select', id: string): void
}>()

const collapsed = ref<Set<string>>(new Set())

function toggleCollapse(id: string) {
  if (collapsed.value.has(id)) {
    collapsed.value.delete(id)
  } else {
    collapsed.value.add(id)
  }
}

function isCollapsed(id: string) {
  return collapsed.value.has(id)
}

const labels: Record<string, string> = {
  VButton: '🔘', VInput: '✏️', VSelect: '📋', VText: '📝', VImage: '🖼️',
  VDivider: '➖', VCard: '🃏', VAlert: '💬', VAvatar: '👤', VLink: '🔗',
  VTabs: '📑', VModal: '🪟', VContainer: '📦', VForm: '📄', VRow: '📐', VCol: '📏',
  VTag: '🏷️', VSteps: '📍', VProgress: '⏳', VRating: '⭐',
  VBreadcrumb: '🍞', VImageGallery: '🏞️', VTable: '📊',
}
</script>

<template>
  <div>
    <div
      class="vcl-tree-node"
      :class="{ 'vcl-tree-node--selected': selectedId === node.id }"
      :style="{ paddingLeft: `${depth * 16 + 8}px` }"
      @click="emit('select', node.id)"
    >
      <button
        v-if="node.children?.length"
        class="vcl-tree-node__toggle"
        @click.stop="toggleCollapse(node.id)"
      >
        {{ isCollapsed(node.id) ? '▶' : '▼' }}
      </button>
      <span v-else class="vcl-tree-node__spacer" />
      <span class="vcl-tree-node__icon">{{ labels[node.type] || '📎' }}</span>
      <span class="vcl-tree-node__type">{{ node.type }}</span>
      <span class="vcl-tree-node__label" v-if="node.props?.text">
        "{{ (node.props.text as string).slice(0, 15) }}{{ (node.props.text as string).length > 15 ? '...' : '' }}"
      </span>
    </div>
    <template v-if="node.children?.length && !isCollapsed(node.id)">
      <TreeNodeFlat
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :selected-id="selectedId"
        :depth="depth + 1"
        @select="(id: string) => emit('select', id)"
      />
    </template>
  </div>
</template>

<style scoped>
.vcl-tree-node {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.1s;
  border-radius: 3px;
  margin: 1px 4px;
}
.vcl-tree-node:hover {
  background: var(--vcl-primary-tint);
}
.vcl-tree-node--selected {
  background: #e8f4ff !important;
  color: var(--vcl-color-primary);
  font-weight: 500;
}
.vcl-tree-node__toggle {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 10px;
  padding: 0 2px;
  color: var(--vcl-text-secondary);
}
.vcl-tree-node__spacer {
  width: 14px;
}
.vcl-tree-node__icon {
  font-size: 12px;
}
.vcl-tree-node__type {
  font-family: monospace;
  color: var(--vcl-text-regular);
}
.vcl-tree-node__label {
  color: var(--vcl-text-secondary);
  font-style: italic;
}
</style>
