/**
 * 轻量 i18n（零依赖）
 *
 * 设计：
 * - `locale` 是模块级 ref，模板里调用 t() 会读取它从而建立响应依赖，
 *   切换语言即全局重渲染。
 * - `t(key, fallback?, params?)` 按点分路径查字典；未命中返回 fallback（也做插值），
 *   再未命中返回 key 本身。这样 spec 展示层可把中文 label 当 fallback 传入，
 *   字典缺翻译时优雅降级，且不破坏 spec 单一数据源。
 * - 持久化到 localStorage `vcl-locale`，启动时 initLocale() 读取。
 */
import { ref } from 'vue'
import { zh } from './zh'
import { en } from './en'

export type Locale = 'zh' | 'en'

const STORAGE_KEY = 'vcl-locale'
const messages: Record<Locale, any> = { zh, en }

export const locale = ref<Locale>('zh')

/** 读取并应用持久化语言（默认 zh） */
export function initLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY) as Locale | null
  if (saved === 'zh' || saved === 'en') locale.value = saved
  return locale.value
}

/** 切换并持久化语言 */
export function setLocale(l: Locale) {
  locale.value = l
  localStorage.setItem(STORAGE_KEY, l)
}

function getByPath(obj: any, path: string): any {
  return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj)
}

function interpolate(str: string, params?: Record<string, any>): string {
  if (!params) return str
  return str.replace(/\{(\w+)\}/g, (_, k: string) =>
    params[k] != null ? String(params[k]) : `{${k}}`,
  )
}

/**
 * 翻译
 * @param key   点分路径，如 'toolbar.undo'
 * @param p1    可选：未命中时的兜底字符串（会插值），或插值参数对象
 * @param p2    仅当 p1 为字符串时使用：插值参数对象
 *
 * 用法：
 *   t('toolbar.undo')                         // 无参数
 *   t('component.VButton', meta.label)        // fallback 兜底（spec 中文）
 *   t('ai.preview', { n: 3 })                 // 仅插值
 *   t('designer.importFail', '导入失败', { msg }) // fallback + 插值
 */
export function t(
  key: string,
  p1?: string | Record<string, any>,
  p2?: Record<string, any>,
): string {
  let fallback: string | undefined
  let params: Record<string, any> | undefined
  if (typeof p1 === 'string') {
    fallback = p1
    params = p2
  } else {
    params = p1
  }
  const raw = getByPath(messages[locale.value], key)
  if (typeof raw === 'string') return interpolate(raw, params)
  if (fallback != null) return interpolate(fallback, params)
  return key
}

export function useI18n() {
  return { t, locale, setLocale }
}

export const localeOptions: { value: Locale; label: string }[] = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'EN' },
]
