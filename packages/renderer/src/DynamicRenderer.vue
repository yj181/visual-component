<script setup lang="ts">
import type { SchemaNode } from './types'
import { computed, inject, reactive } from 'vue'

interface Props {
  schema: SchemaNode
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'node-click', node: SchemaNode): void
}>()

/**
 * 组件注册表 — 通过 provide/inject 注入，避免循环依赖
 * key: 组件类型名，value: Vue 组件
 */
const componentRegistry = inject<Map<string, any>>('componentRegistry', new Map())

/**
 * 页面级共享数据状态 — 由 Designer provide，组件可读写
 * 读取走 bindings（响应式追踪），写入走事件处理器注入的 state
 */
const pageState = inject<Record<string, any>>('vclPageState', reactive({}))

/**
 * 获取当前节点对应的 Vue 组件
 */
const component = computed(() => componentRegistry.get(props.schema.type))

function handleClick() {
  emit('node-click', props.schema)
}

/** 按点路径（a.b.c）从 state 取值 */
function getStateValue(path: string): any {
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), pageState as any)
}

/**
 * 处理子组件的事件透传
 */
function getBindProps() {
  const { id, type, style, children, events, prop, bindings, ...rest } = props.schema

  // 绑定用户事件（注入 state 与 event）
  const eventHandlers: Record<string, any> = {}
  if (events) {
    for (const [eventName, handlerCode] of Object.entries(events)) {
      const vueEventKey = `on${eventName.charAt(0).toUpperCase() + eventName.slice(1)}`
      const userHandler = (e?: any) => {
        try { new Function('state', 'event', handlerCode)(pageState, e) }
        catch (err) { console.error('[VCL] event handler error:', err) }
      }
      if (vueEventKey === 'onClick') {
        const orig = handleClick
        eventHandlers[vueEventKey] = (e: Event) => { orig(); userHandler(e) }
      } else {
        eventHandlers[vueEventKey] = userHandler
      }
    }
  }

  // 合并 props
  const merged: Record<string, any> = { ...rest.props }

  // 数据绑定覆盖对应 prop（响应式：读 pageState 触发追踪）
  if (bindings) {
    for (const [propKey, statePath] of Object.entries(bindings)) {
      merged[propKey] = getStateValue(statePath)
    }
  }

  return {
    ...merged,
    ...(prop ? { prop } : {}),
    style,
    class: props.schema.className,
    onClick: handleClick,
    ...eventHandlers,
  }
}
</script>

<template>
  <component
    :is="component"
    v-if="component"
    v-bind="getBindProps()"
    :data-vcl-node-id="schema.id"
    :data-vcl-node-type="schema.type"
  >
    <template v-if="schema.children?.length">
      <DynamicRenderer
        v-for="child in schema.children"
        :key="child.id"
        :schema="child"
        @node-click="(node: SchemaNode) => emit('node-click', node)"
      />
    </template>
  </component>
  <div v-else class="vcl-unknown-component">
    <slot>
      未知组件: {{ schema.type }}
    </slot>
  </div>
</template>

<style scoped>
.vcl-unknown-component {
  padding: 8px 12px;
  background: var(--vcl-danger-bg);
  border: 1px dashed var(--vcl-color-danger);
  border-radius: 4px;
  color: var(--vcl-color-danger);
  font-size: 12px;
}
</style>
