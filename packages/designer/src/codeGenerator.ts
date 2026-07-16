/**
 * 代码生成器 — 将 Schema 转换为 Vue SFC 代码
 */
import type { SchemaNode } from '@vcl/renderer'
import { escapeAttr, safeUrl } from './escape'

/** 生成组件代码 */
export function generateVueCode(schema: SchemaNode): string {
  const imports = new Set<string>()
  const components = collectComponents(schema, imports)
  const template = generateTemplate(schema, 2)
  const importStr = Array.from(imports)
    .map(name => `import ${name} from '@vcl/components/src/basic/${name}.vue'`)
    .join('\n')

  return `<script setup lang="ts">
${importStr}
import { ref } from 'vue'

const formData = ref<Record<string, any>>({})
</script>

<template>
${template}
</template>

<style scoped>
.page-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}
</style>
`
}

function collectComponents(node: SchemaNode, imports: Set<string>) {
  // 只收集基础组件，布局组件用原生 flex
  const basicComponents = ['VButton', 'VInput', 'VSelect', 'VText', 'VImage',
    'VDivider', 'VCard', 'VAlert', 'VAvatar', 'VLink', 'VTabs', 'VModal', 'VTable']
  if (basicComponents.includes(node.type)) {
    imports.add(node.type)
  }
  node.children?.forEach(child => collectComponents(child, imports))
}

function generateTemplate(node: SchemaNode, indent: number): string {
  const pad = ' '.repeat(indent)
  const props = node.props || {}

  switch (node.type) {
    case 'VContainer': {
      const style = buildFlexStyle(props)
      const attrs = style ? ` style="${style}"` : ''
      const childIndent = indent + 2
      const children = (node.children || []).map(c => generateTemplate(c, childIndent)).join('\n')
      return `${pad}<div class="flex-container"${attrs}>\n${children}\n${pad}</div>`
    }

    case 'VButton':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VInput':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VSelect':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VText':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VImage':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VDivider':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VCard': {
      const titleAttr = props.title ? ` title="${escapeAttr(props.title)}"` : ''
      const children = (node.children || []).map(c => generateTemplate(c, indent + 2)).join('\n')
      return `${pad}<${node.type}${titleAttr}>\n${children}\n${pad}</${node.type}>`
    }

    case 'VAlert':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VAvatar':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VLink':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VTabs':
      return `${pad}<${node.type}${buildProps(props)} />`

    case 'VForm': {
      const children = (node.children || []).map(c => generateTemplate(c, indent + 2)).join('\n')
      return `${pad}<div class="form-wrapper">\n${children}\n${pad}</div>`
    }

    default:
      return `${pad}<!-- 未知组件: ${node.type} -->`
  }
}

function buildFlexStyle(props: Record<string, any>): string {
  const styles: string[] = []
  if (props.direction) styles.push(`flex-direction: ${escapeAttr(props.direction)}`)
  if (props.gap) styles.push(`gap: ${escapeAttr(props.gap)}`)
  if (props.justify) styles.push(`justify-content: ${escapeAttr(props.justify)}`)
  if (props.align) styles.push(`align-items: ${escapeAttr(props.align)}`)
  if (props.padding) styles.push(`padding: ${escapeAttr(props.padding)}`)
  return styles.length ? styles.join('; ') : ''
}

const URL_PROPS = new Set(['href', 'src', 'action', 'poster'])

function buildProps(props: Record<string, any>): string {
  const parts: string[] = []
  for (const [key, value] of Object.entries(props)) {
    if (value == null) continue
    if (typeof value === 'boolean') {
      if (value) parts.push(` :${key}="true"`)
    } else if (typeof value === 'number') {
      parts.push(` :${key}="${value}"`)
    } else if (typeof value === 'object') {
      // 对象/数组 props 用 v-bind + JSON，避免 String() 成 [object Object]
      parts.push(` :${key}="${escapeAttr(JSON.stringify(value))}"`)
    } else {
      const v = URL_PROPS.has(key) ? safeUrl(value) : escapeAttr(value)
      parts.push(` ${key}="${v}"`)
    }
  }
  return parts.join('')
}
