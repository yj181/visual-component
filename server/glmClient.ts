/**
 * 智谱 GLM 调用封装
 *
 * 鉴权说明（无法在线核对，按需切换）：
 * - 默认：Authorization: Bearer {VCL_GLM_API_KEY}（v4 接口对多数控制台密钥直接生效）
 * - 备选：若你的密钥需 JWT 签名，把 VCL_GLM_USE_JWT=1，
 *   会用密钥的 id.secret 两段生成 HS256 JWT。
 *
 * 端点 / 模型名全部来自 .env，方便随官方调整而无需改代码。
 */
import crypto from 'node:crypto'
import 'dotenv/config'

const API_KEY = process.env.VCL_GLM_API_KEY || ''
const ENDPOINT = process.env.VCL_GLM_ENDPOINT || 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
const MODEL = process.env.VCL_GLM_MODEL || 'glm-5.2'
const USE_JWT = process.env.VCL_GLM_USE_JWT === '1'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/** 用 id.secret 生成智谱 JWT（HS256 + sign_type=SIGN） */
function buildJWT(id: string, secret: string): string {
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', sign_type: 'SIGN' }),
  ).toString('base64url')
  const now = Date.now()
  const payload = Buffer.from(
    JSON.stringify({ api_key: id, exp: now + 3600 * 1000, timestamp: now }),
  ).toString('base64url')
  const signingInput = `${header}.${payload}`
  const sig = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest('base64url')
  return `${signingInput}.${sig}`
}

function buildAuthHeader(): string {
  if (!API_KEY) throw new Error('VCL_GLM_API_KEY 未配置（见 server/.env）')
  if (USE_JWT) {
    const [id, secret] = API_KEY.split('.')
    if (!id || !secret) throw new Error('VCL_GLM_USE_JWT=1 但 APIKey 不是 id.secret 格式')
    return `Bearer ${buildJWT(id, secret)}`
  }
  return `Bearer ${API_KEY}`
}

/** 调用 GLM，返回 message.content 文本 */
export async function chat(messages: ChatMessage[]): Promise<string> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: buildAuthHeader(),
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      // 强制 JSON 输出（智谱支持；个别模型不支持时由 prompt 兜底）
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`GLM 接口 ${res.status}: ${text || res.statusText}`)
  }

  const data = await res.json() as any
  const content: string = data?.choices?.[0]?.message?.content ?? ''
  if (!content) throw new Error('GLM 返回为空')
  return content
}
