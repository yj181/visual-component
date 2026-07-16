/**
 * VCL AI 服务 — 独立 Node 进程
 *
 * 职责：接收前端的生成/改写请求，拼装 prompt，调用智谱 GLM，
 *      解析返回的 JSON 节点并回传。前端再做严格 repair。
 *
 * 不持有任何业务逻辑，只做 LLM 代理 + prompt 组装。
 * key 通过 .env 注入，不会进入前端。
 */
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serve } from '@hono/node-server'
import 'dotenv/config'
import { chat } from './glmClient'
import { buildSystemPrompt, buildUserPrompt, extractNodes } from './prompt'

const app = new Hono()

app.use(
  '/api/*',
  cors({
    origin: process.env.VCL_CORS_ORIGIN || 'http://localhost:5173',
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  }),
)

app.get('/api/health', (c) => c.json({ ok: true, model: process.env.VCL_GLM_MODEL || 'glm-5.2' }))

interface GenerateBody {
  mode?: 'generate' | 'rewrite'
  instruction?: string
  contextSchema?: unknown
  componentSpec?: any
}

app.post('/api/ai/generate', async (c) => {
  const body = await c.req.json<GenerateBody>().catch(() => ({} as GenerateBody))
  const { mode = 'generate', instruction, contextSchema, componentSpec } = body

  if (!instruction || !instruction.trim()) {
    return c.json({ error: 'instruction 不能为空' }, 400)
  }
  if (!componentSpec) {
    return c.json({ error: '缺少 componentSpec（前端未传入组件目录）' }, 400)
  }

  const messages = [
    { role: 'system' as const, content: buildSystemPrompt(componentSpec) },
    { role: 'user' as const, content: buildUserPrompt(mode, instruction, contextSchema) },
  ]

  try {
    const content = await chat(messages)
    const nodes = extractNodes(content)
    return c.json({ nodes })
  } catch (e: any) {
    console.error('[VCL AI] 生成失败:', e?.message || e)
    return c.json({ error: e?.message || '生成失败' }, 500)
  }
})

const port = Number(process.env.VCL_AI_PORT) || 8787
serve({ fetch: app.fetch, port }, (info) => {
  console.log(`VCL AI 服务已启动: http://localhost:${info.port}`)
  console.log(`模型: ${process.env.VCL_GLM_MODEL || 'glm-5.2'}`)
  if (!process.env.VCL_GLM_API_KEY) {
    console.warn('⚠️  未配置 VCL_GLM_API_KEY，请复制 server/.env.example 为 server/.env 并填入')
  }
})
