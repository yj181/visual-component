<script setup lang="ts">
/**
 * 左侧物料面板
 * 展示所有可用组件，支持拖拽到画布
 */
import { componentMetas, getMetasByCategory } from '@vcl/components'
import type { ComponentMeta, SchemaNode } from '@vcl/renderer'
import { ref, computed } from 'vue'
import { customMetas } from './customRegistry'
import { useI18n } from './i18n'

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'add-node', node: SchemaNode): void
}>()

const searchQuery = ref('')

// 合并内置组件 + 响应式自定义组件
const categories = computed(() => {
  const map = getMetasByCategory()
  if (customMetas.value.length) {
    map.custom = [...customMetas.value]
  }
  return map
})

// 过滤后的分类
const filteredCategories = computed(() => {
  const cats = categories.value
  if (!searchQuery.value) return cats
  const query = searchQuery.value.toLowerCase()
  const filtered: Record<string, ComponentMeta[]> = {}
  for (const [cat, items] of Object.entries(cats)) {
    const matched = items.filter(m =>
      m.type.toLowerCase().includes(query) ||
      m.label.toLowerCase().includes(query)
    )
    if (matched.length) filtered[cat] = matched
  }
  return filtered
})

let idCounter = 0
function generateId() {
  return `node-${Date.now()}-${++idCounter}`
}

function handleDragStart(meta: ComponentMeta, e: DragEvent) {
  e.dataTransfer!.setData('text/plain', meta.type)
}

function onDragOver(e: DragEvent) {
  e.preventDefault()
  e.dataTransfer!.dropEffect = 'copy'
}
</script>

<template>
  <div class="vcl-material-panel" @dragover="onDragOver">
    <div class="vcl-material-panel__title">{{ t('material.title') }}</div>
    <div class="vcl-material-panel__search">
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="t('material.searchPh')"
        class="vcl-material-panel__input"
      />
    </div>
    <div
      v-for="([cat, items]) in Object.entries(filteredCategories)"
      :key="cat"
      class="vcl-material-panel__group"
    >
      <div class="vcl-material-panel__group-title">
        {{ t('category.' + cat, cat) }}
      </div>
      <div class="vcl-material-panel__list">
        <div
          v-for="meta in items"
          :key="meta.type"
          class="vcl-material-panel__item"
          draggable="true"
          @dragstart="handleDragStart(meta, $event)"
        >
          <span class="vcl-material-panel__item-icon">{{ meta.icon }}</span>
          <span class="vcl-material-panel__item-label">{{ t('component.' + meta.type, meta.label) }}</span>
        </div>
      </div>
    </div>
    <div v-if="!Object.keys(filteredCategories).length" class="vcl-material-panel__no-result">
      {{ t('material.noResult') }}
    </div>
  </div>
</template>

<style scoped>
.vcl-material-panel {
  width: 220px;
  background: var(--vcl-bg-base);
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  flex-shrink: 0;
}
.vcl-material-panel__title {
  padding: 16px;
  font-size: 15px;
  font-weight: 600;
  color: var(--vcl-text-primary);
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-material-panel__search {
  padding: 8px 12px;
  border-bottom: 1px solid var(--vcl-border-lighter);
}
.vcl-material-panel__input {
  width: 100%;
  height: 30px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  box-sizing: border-box;
}
.vcl-material-panel__input:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-material-panel__no-result {
  padding: 24px;
  text-align: center;
  color: var(--vcl-text-placeholder);
  font-size: 13px;
}
.vcl-material-panel__group {
  border-bottom: 1px solid var(--vcl-border-lighter);
}
.vcl-material-panel__group-title {
  padding: 8px 16px;
  font-size: 12px;
  color: var(--vcl-text-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
}
.vcl-material-panel__list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 6px 12px 12px;
}
.vcl-material-panel__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  background: var(--vcl-fill);
  border: 1px solid var(--vcl-border-light);
  border-radius: 6px;
  cursor: grab;
  transition: all 0.15s;
  font-size: 12px;
  user-select: none;
}
.vcl-material-panel__item:hover {
  border-color: var(--vcl-color-primary);
  background: var(--vcl-primary-tint);
  transform: translateY(-1px);
}
.vcl-material-panel__item:active {
  cursor: grabbing;
}
.vcl-material-panel__item-icon {
  font-size: 18px;
}
.vcl-material-panel__item-label {
  color: var(--vcl-text-regular);
}

@media (max-width: 1100px) {
  .vcl-material-panel {
    width: 160px;
  }
}
</style>
