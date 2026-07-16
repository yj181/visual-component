/**
 * AI 生成结果的校验与修复
 *
 * GLM 返回的 JSON 通常"差不多但不完全对"，必须修复后才能安全接入画布：
 * - type 不在注册表 → 降级为 VText 占位
 * - 缺 id → 生成唯一 id（始终重新生成，避免与画布已有节点冲突）
 * - 非容器类型却带 children → 丢弃 children
 * - props 缺字段 → 以 meta.defaultProps 为底合并
 *
 * 注意：枚举取值不做硬性拒绝（enumOptions 只在 prompt 里作引导），
 * 因为同名 prop 在不同组件含义不同（如 VAlert.type vs VButton.type）。
 */
import type { SchemaNode } from '@vcl/renderer'
import { componentSpec } from '@vcl/components'
import { t } from '../i18n'

let _counter = 0
function genId(): string {
  return `ai-${Date.now()}-${++_counter}`
}

/** 递归修复最大深度，超过即截断（防止外部/AI 病态嵌套导致栈溢出） */
const MAX_REPAIR_DEPTH = 100

const metasByType = new Map(componentSpec.metas.map((m) => [m.type, m]))
const containerSet = new Set(componentSpec.containerTypes)

/** 以默认 props 为底合并 raw props，丢弃 null/undefined */
function mergeProps(
  defaults: Record<string, any> | undefined,
  raw: any,
): Record<string, any> {
  const out: Record<string, any> = { ...(defaults || {}) }
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (v !== null && v !== undefined) out[k] = v
    }
  }
  return out
}

function repairNode(raw: any, depth = 0): SchemaNode {
  if (!raw || typeof raw !== 'object') {
    return { id: genId(), type: 'VText', props: { text: t('ai.invalidNode') } }
  }

  let type = typeof raw.type === 'string' ? raw.type : ''
  if (!metasByType.has(type)) {
    // 未知类型 → 降级为 VText，把原始 props 文本化展示，避免整段丢失
    type = 'VText'
  }
  const meta = metasByType.get(type)!
  const isContainer = containerSet.has(type)

  const node: SchemaNode = {
    id: genId(),
    type,
    props: mergeProps(meta.defaultProps, raw.props),
  }

  if (raw.style && typeof raw.style === 'object') node.style = raw.style
  if (typeof raw.className === 'string') node.className = raw.className
  if (raw.events && typeof raw.events === 'object') node.events = raw.events
  if (typeof raw.prop === 'string') node.prop = raw.prop

  if (isContainer) {
    if (depth >= MAX_REPAIR_DEPTH) {
      // 超深嵌套截断：不再递归，避免外部/AI 病态结构导致栈溢出
      node.children = []
    } else {
      const kids = Array.isArray(raw.children) ? raw.children : []
      node.children = kids.map((k) => repairNode(k, depth + 1))
    }
  }
  // 非容器：忽略 children

  return node
}

/** 入口：接受数组、{ nodes } 或单个节点对象，统一返回修复后的节点数组 */
export function repairNodes(raw: any): SchemaNode[] {
  if (!raw) return []
  let arr: any[]
  if (Array.isArray(raw)) arr = raw
  else if (Array.isArray(raw.nodes)) arr = raw.nodes
  else if (raw.node) arr = [raw.node]
  else if (raw.type) arr = [raw]
  else return []
  return arr.map((n) => repairNode(n, 0))
}
