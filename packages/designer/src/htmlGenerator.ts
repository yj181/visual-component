/**
 * 导出独立 HTML 页面 — 包含完整的 Vue 运行时
 *
 * 生成单个扁平 template 字符串（createApp({ template })），各组件直接以 HTML 片段
 * 拼接进父节点，避免「每节点 { template: `...` }」造成的反引号嵌套语法错。
 */
import type { SchemaNode } from '@vcl/renderer'
import { escapeText, escapeAttr, safeTag, safeUrl } from './escape'

/** 生成 standalone HTML */
export function generateHtml(schema: SchemaNode, title = 'VCL Page'): string {
  const html = buildProps(schema)

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeText(title)}</title>
  <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"><\/script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .page { max-width: 1200px; margin: 0 auto; padding: 24px; }
    ${generateCss()}
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
    const { createApp, ref } = Vue
    createApp({ template: \`${html}\` }).mount('#app')
  <\/script>
</body>
</html>`
}

/** 返回组件的 HTML 片段（直接拼接进父 template，不再包 { template } 对象） */
function buildProps(node: SchemaNode): string {
  const children = (node.children || []).map(c => buildProps(c)).join('\n')
  const p = node.props || {}

  switch (node.type) {
    case 'VContainer':
      return `<div class="flex-container" style="display:flex;flex-direction:${escapeAttr(p.direction) || 'column'};gap:${escapeAttr(p.gap) || '12px'};padding:${escapeAttr(p.padding) || '0'};justify-content:${escapeAttr(p.justify) || 'flex-start'};align-items:${escapeAttr(p.align) || 'stretch'}">${node.children?.length ? '\n' + children + '\n    ' : ''}</div>`

    case 'VButton': {
      const bg = p.type === 'primary' ? '#409eff' : p.type === 'success' ? '#67c23a' : p.type === 'danger' ? '#f56c6c' : '#fff'
      const color = p.type === 'default' ? '#606266' : '#fff'
      return `<button class="vcl-btn vcl-btn--${escapeAttr(p.type) || 'default'} vcl-btn--${escapeAttr(p.size) || 'medium'}" style="padding:8px 15px;border:1px solid #dcdfe6;border-radius:4px;cursor:pointer;background:${bg};color:${color}">${escapeText(p.text) || '按钮'}</button>`
    }

    case 'VText': {
      const tag = safeTag(p.tag)
      return `<${tag} style="color:${escapeAttr(p.color) || '#303133'};font-size:${escapeAttr(p.fontSize) || '14px'};text-align:${escapeAttr(p.align) || 'left'}">${escapeText(p.text)}</${tag}>`
    }

    case 'VInput':
      return `<div style="margin-bottom:16px"><label style="display:block;margin-bottom:4px;font-size:14px">${escapeText(p.label)}</label><input type="${escapeAttr(p.type) || 'text'}" placeholder="${escapeAttr(p.placeholder)}" style="width:100%;height:32px;border:1px solid #dcdfe6;border-radius:4px;padding:0 8px" /></div>`

    case 'VDivider':
      return `<div style="display:flex;align-items:center;margin:16px 0;border-top:1px solid #dcdfe6"><span style="padding:0 16px;font-size:14px;color:#606266">${escapeText(p.text)}</span></div>`

    case 'VCard': {
      const title = escapeText(p.title)
      return `<div style="background:#fff;border:1px solid #ebeef5;border-radius:8px;padding:${escapeAttr(p.padding) || '16px'};box-shadow:0 2px 12px rgba(0,0,0,0.1)">${title ? `<div style="font-size:16px;font-weight:600;margin-bottom:12px">${title}</div>` : ''}${node.children?.length ? '\n' + children + '\n    ' : ''}</div>`
    }

    case 'VAlert': {
      const bg = p.type === 'info' ? '#edf2fc' : p.type === 'success' ? '#f0f9eb' : p.type === 'warning' ? '#fdf6ec' : '#fef0f0'
      const bd = p.type === 'info' ? '#d9ecff' : p.type === 'success' ? '#e1f3d8' : p.type === 'warning' ? '#faecd8' : '#fde2e2'
      const title = escapeText(p.title)
      const description = escapeText(p.description)
      return `<div style="padding:12px 16px;border-radius:4px;background:${bg};border:1px solid ${bd};margin-bottom:12px"><strong>${title}</strong>${description ? `<p style="font-size:13px;color:#606266;margin-top:4px">${description}</p>` : ''}</div>`
    }

    case 'VImage':
      return `<img src="${safeUrl(p.src)}" alt="${escapeAttr(p.alt)}" style="width:${escapeAttr(p.width) || '100%'};border-radius:${escapeAttr(p.radius) || '4px'}" />`

    case 'VImageGallery': {
      const size = escapeAttr(p.size) || '120px'
      const radius = escapeAttr(p.radius) || '6px'
      return `<div style="display:grid;grid-template-columns:repeat(${escapeAttr(p.columns) || '3'},1fr);gap:${escapeAttr(p.gap) || '8px'}"><img src="https://picsum.photos/300/200?random=1" style="width:100%;height:${size};object-fit:cover;border-radius:${radius}" /><img src="https://picsum.photos/300/200?random=2" style="width:100%;height:${size};object-fit:cover;border-radius:${radius}" /><img src="https://picsum.photos/300/200?random=3" style="width:100%;height:${size};object-fit:cover;border-radius:${radius}" /></div>`
    }

    case 'VAvatar':
      return `<div style="width:${escapeAttr(p.size) || '40px'};height:${escapeAttr(p.size) || '40px'};border-radius:50%;background:${escapeAttr(p.bgColor) || '#409eff'};display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:16px">${escapeText(p.text)}</div>`

    case 'VLink': {
      const color = p.type === 'primary' ? '#409eff' : p.type === 'danger' ? '#f56c6c' : '#606266'
      return `<a href="${safeUrl(p.href, '#')}" style="color:${color};text-decoration:none;font-size:14px">${escapeText(p.text) || '链接'}</a>`
    }

    case 'VTag': {
      const bg = p.type === 'primary' ? '#ecf5ff' : '#f4f4f5'
      const color = p.type === 'primary' ? '#409eff' : '#909399'
      return `<span style="display:inline-block;padding:4px 10px;border-radius:4px;font-size:12px;background:${bg};color:${color}">${escapeText(p.text) || '标签'}</span>`
    }

    case 'VProgress': {
      const pctAttr = escapeAttr(p.percentage ?? 0)
      return `<div style="display:flex;align-items:center;gap:12px"><div style="flex:1;background:#ebeef5;border-radius:4px;height:${escapeAttr(p.height) || '8px'};overflow:hidden"><div style="width:${pctAttr}%;height:100%;background:${escapeAttr(p.color) || '#409eff'};border-radius:4px"></div></div><span style="font-size:13px">${escapeText(p.percentage ?? 0)}%</span></div>`
    }

    case 'VRating': {
      const modelValue = Number(p.modelValue) || 0
      const max = Number(p.max) || 5
      const stars = '★'.repeat(modelValue) + '☆'.repeat(Math.max(0, max - modelValue))
      return `<div style="color:#e6a23c;font-size:${escapeAttr(p.size) || '20px'}">${stars}</div>`
    }

    case 'VBreadcrumb':
      return `<nav style="display:flex;align-items:center;gap:4px;font-size:14px"><a href="#" style="color:#409eff;text-decoration:none">首页</a><span style="color:#c0c4cc">/</span><a href="#" style="color:#409eff;text-decoration:none">列表</a><span style="color:#c0c4cc">/</span><span>详情</span></nav>`

    case 'VSteps':
      return `<div style="display:flex;gap:0"><div style="display:flex;gap:8px;flex:1"><div style="width:28px;height:28px;border-radius:50%;border:2px solid #67c23a;background:#67c23a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px">✓</div><div><div style="font-size:14px;font-weight:500">步骤一</div></div></div></div>`

    case 'VTabs':
      return `<div><div style="display:flex;border-bottom:2px solid #ebeef5"><div style="padding:10px 20px;color:#409eff;font-weight:500;border-bottom:2px solid #409eff">标签一</div><div style="padding:10px 20px;color:#606266">标签二</div></div><div style="padding:16px 0"></div></div>`

    case 'VModal':
      return `<div style="display:none"></div>`

    case 'VForm':
      return `<div style="width:100%">${node.children?.length ? '\n' + children + '\n    ' : ''}</div>`

    default:
      return `<div></div>`
  }
}

function generateCss(): string {
  return `
    .vcl-btn { border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; font-weight: 500; }
    .vcl-btn--primary { background: #409eff; color: #fff; }
    .vcl-btn--success { background: #67c23a; color: #fff; }
    .vcl-btn--danger { background: #f56c6c; color: #fff; }
    .vcl-btn--default { background: #fff; color: #606266; border: 1px solid #dcdfe6; }
    .vcl-btn--small { padding: 5px 11px; font-size: 12px; }
    .vcl-btn--medium { padding: 8px 15px; font-size: 14px; }
    .vcl-btn--large { padding: 12px 19px; font-size: 16px; }
    .flex-container { display: flex; }
  `
}
