/**
 * Prompt 组装
 *
 * 接收前端传来的 componentSpec（组件 API 契约），序列化成紧凑的"组件目录"，
 * 配合 SchemaNode 结构说明与一个 few-shot 示例，引导 GLM 产出合法 JSON。
 */

interface SpecProp {
  value: string | boolean
  label: string
}
interface ComponentSpec {
  metas: { type: string; label: string; category: string; defaultProps?: Record<string, any> }[]
  enumOptions: Record<string, SpecProp[]>
  fieldLabels: Record<string, string>
  containerTypes: string[]
}

/** 把一个组件的 props 压成 "key[取值1|取值2]" 形式 */
function describeProps(
  defaultProps: Record<string, any> | undefined,
  enumOptions: Record<string, SpecProp[]>,
): string {
  if (!defaultProps) return ''
  return Object.keys(defaultProps)
    .map((k) => {
      const opts = enumOptions[k]
      if (Array.isArray(opts) && opts.length) {
        return `${k}[${opts.map((o) => String(o.value)).join('|')}]`
      }
      const v = defaultProps[k]
      if (typeof v === 'boolean') return `${k}[bool]`
      if (typeof v === 'number') return `${k}[num]`
      if (Array.isArray(v)) return `${k}[array]`
      if (v && typeof v === 'object') return `${k}[object]`
      return k
    })
    .join(', ')
}

/** 序列化组件目录 */
function buildCatalog(spec: ComponentSpec): string {
  const containerSet = new Set(spec.containerTypes)
  return spec.metas
    .map((m) => {
      const isContainer = containerSet.has(m.type) ? '容器' : '非容器'
      const props = describeProps(m.defaultProps, spec.enumOptions)
      return `- ${m.type} (${m.category}, ${isContainer})${props ? ': ' + props : ''}`
    })
    .join('\n')
}

const SCHEMA_DOC = `## SchemaNode 结构
每个节点形如：
{ "type": "组件类型名", "props": { ... }, "children": [ ... ] }
可选字段：style、className、events、prop。
规则：
- id 可省略，系统会自动补全。
- 仅"容器"类型组件（VContainer/VRow/VCol/VForm/VCard）可有 children。
- 非容器组件不要写 children。
- props 必须使用各组件列出的合法取值。`

const EXAMPLE = `## 示例
需求："一个登录页，标题 + 用户名密码表单 + 登录按钮"
输出：
{ "nodes": [ { "type": "VContainer", "props": { "direction": "column", "gap": "16px", "padding": "40px", "align": "center", "justify": "center" }, "children": [ { "type": "VText", "props": { "text": "欢迎登录", "tag": "h2", "fontSize": "28px", "color": "#303133" } }, { "type": "VForm", "props": { "labelWidth": "0px" }, "children": [ { "type": "VInput", "props": { "placeholder": "用户名/邮箱", "clearable": true } }, { "type": "VInput", "props": { "placeholder": "密码", "type": "password" } } ] }, { "type": "VButton", "props": { "text": "登 录", "type": "primary", "size": "large", "block": true } } ] } ] }`

export function buildSystemPrompt(spec: ComponentSpec): string {
  return [
    '你是 VCL 低代码页面生成助手。根据用户需求，输出符合 VCL Schema 的组件树 JSON。',
    '',
    '## 组件目录',
    buildCatalog(spec),
    '',
    SCHEMA_DOC,
    '',
    '## 输出格式',
    '严格输出 JSON 对象：{ "nodes": [ SchemaNode, ... ] }',
    '改写模式下，nodes 为替换选中子树的一个或多个节点。',
    '不要输出任何解释、markdown 代码块或多余文字，只输出 JSON。',
    '',
    EXAMPLE,
  ].join('\n')
}

export function buildUserPrompt(
  mode: 'generate' | 'rewrite',
  instruction: string,
  contextSchema?: unknown,
): string {
  if (mode === 'rewrite' && contextSchema) {
    return [
      '当前选中的组件子树 JSON 如下：',
      '```json',
      JSON.stringify(contextSchema),
      '```',
      '',
      '修改要求：' + instruction,
      '请在此基础上改写，返回替换后的节点（可返回多个），输出 { "nodes": [...] }。',
    ].join('\n')
  }
  return '需求：' + instruction + '\n请生成页面组件树，输出 { "nodes": [...] }。'
}

/** 从模型返回内容中提取 nodes 数组（容错：处理 markdown 包裹 / 纯文本包裹） */
export function extractNodes(content: string): unknown[] {
  const tryParse = (s: string): any => {
    try {
      return JSON.parse(s)
    } catch {
      return null
    }
  }

  let parsed = tryParse(content)
  if (parsed === null) {
    // 尝试从文本中抠出第一个 JSON 对象
    const m = content.match(/\{[\s\S]*\}/)
    if (m) parsed = tryParse(m[0])
  }
  if (parsed === null) return []

  if (Array.isArray(parsed)) return parsed
  if (Array.isArray(parsed.nodes)) return parsed.nodes
  if (parsed.node) return [parsed.node]
  // 兜底：单个 SchemaNode 对象
  if (parsed.type) return [parsed]
  return []
}
