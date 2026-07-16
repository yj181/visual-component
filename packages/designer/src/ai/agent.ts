/**
 * 浏览器侧 AI 调用
 *
 * 只负责把请求转发给独立 Node 服务并修复结果，不持有 API key。
 * componentSpec 作为"组件 API 契约"随请求带给服务端拼 prompt。
 */
import type { SchemaNode } from '@vcl/renderer'
import { componentSpec } from '@vcl/components'
import { repairNodes } from './repair'
import { t } from '../i18n'

// AI 服务地址，可用 VITE_AI_API_BASE 覆盖（playground/.env）
const API_BASE = (import.meta as any).env?.VITE_AI_API_BASE || 'http://localhost:8787'

interface GenerateBody {
  mode: 'generate' | 'rewrite'
  instruction: string
  contextSchema?: SchemaNode
  componentSpec: typeof componentSpec
}

async function callServer(body: GenerateBody): Promise<SchemaNode[]> {
  const res = await fetch(`${API_BASE}/api/ai/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    let msg = t('ai.errService', { status: res.status })
    try {
      const data = await res.json()
      if (data?.error) msg = data.error
    } catch {}
    throw new Error(msg)
  }

  const data = await res.json()
  return repairNodes(data.nodes)
}

/** 生成整页 / 追加组件 */
export async function generatePage(instruction: string): Promise<SchemaNode[]> {
  return callServer({ mode: 'generate', instruction, componentSpec })
}

/** 改写当前选中的子树 */
export async function rewriteNode(
  instruction: string,
  contextNode: SchemaNode,
): Promise<SchemaNode[]> {
  return callServer({
    mode: 'rewrite',
    instruction,
    contextSchema: contextNode,
    componentSpec,
  })
}
