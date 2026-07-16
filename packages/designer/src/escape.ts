/**
 * 导出代码生成用的字符转义工具
 *
 * 用户在属性面板填写的文案（props.text/href/src/title 等）来自不可信来源
 * （AI 生成 / URL 导入 / 用户自由输入），直接拼进生成的 HTML / Vue 模板会引发：
 *  - HTML 注入：含 < > " 的值可逃逸标签或属性 → XSS
 *  - Vue 模板注入：含 {{ }} 的文本会被 Vue 当插值表达式执行 → XSS
 *  - URL scheme 注入：href/src 填 javascript: 可执行脚本 → XSS
 *
 * 因此所有从 props 取的字符串在拼进模板前必须转义。
 */

/** 转义 HTML 文本节点内容：防标签注入 + 防 Vue 插值注入 */
export function escapeText(s: unknown): string {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // 破坏 Vue 插值定界符 {{ }}：浏览器渲染时解码回字面花括号，不会被 Vue 当表达式执行
    .replace(/{{/g, '&#123;&#123;')
    .replace(/}}/g, '&#125;&#125;')
    // 破坏 JS 模板字符串定界/插值（htmlGenerator 把内容嵌在反引号模板里）
    .replace(/`/g, '&#96;')
    .replace(/\$/g, '&#36;')
}

/** 转义 HTML 属性值：防属性逃逸（覆盖 & < > " '） */
export function escapeAttr(s: unknown): string {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    // 破坏 JS 模板字符串定界/插值（htmlGenerator 把属性值嵌在反引号模板里）
    .replace(/`/g, '&#96;')
    .replace(/\$/g, '&#36;')
}

/** 校验 HTML 标签名，非法则回退到 fallback（标签名不能靠转义防注入） */
export function safeTag(s: unknown, fallback = 'p'): string {
  return typeof s === 'string' && /^[a-zA-Z][a-zA-Z0-9-]*$/.test(s) ? s : fallback
}

/** 安全 URL：拒绝 javascript:/vbscript:/data: 等危险 scheme，允许 http(s)/mailto/tel/相对路径/锚点 */
export function safeUrl(s: unknown, fallback = ''): string {
  if (typeof s !== 'string') return fallback
  const trimmed = s.trim()
  if (!trimmed) return fallback
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.\-]*):/.exec(trimmed)
  if (scheme) {
    const name = scheme[1].toLowerCase()
    if (name !== 'http' && name !== 'https' && name !== 'mailto' && name !== 'tel') {
      return fallback
    }
  }
  return escapeAttr(trimmed)
}
