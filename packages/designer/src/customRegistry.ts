/**
 * 自定义组件注册
 *
 * 用户通过 CustomPanel 定义组件（label/icon/defaultProps + 基于 h 的 render 代码），
 * 存 localStorage；启动时加载并 eval 成 Vue 函数式组件，注册进 componentRegistry，
 * 同时写入响应式 customMetas 供物料面板显示「自定义」分类。
 *
 * render 代码可使用 h(标签, props/data, children) 与传入的 props。
 * 例：return h('div', { style: { padding: '8px', color: props.color } }, props.text)
 */
import { ref, h, type FunctionalComponent } from 'vue'
import type { ComponentMeta } from '@vcl/renderer'
import { componentRegistry } from '@vcl/components'

export interface CustomComponentDef {
  type: string
  label: string
  icon: string
  defaultProps: Record<string, any>
  renderCode: string
}

const STORAGE_KEY = 'vcl-custom-components'

/** 响应式自定义组件元信息（物料面板读取） */
export const customMetas = ref<ComponentMeta[]>([])

function registerOne(def: CustomComponentDef) {
  try {
    const renderFn = new Function('h', 'props', def.renderCode)
    const Comp: FunctionalComponent<any> = (props) => renderFn(h, { ...def.defaultProps, ...props })
    componentRegistry.set(def.type, Comp as any)
  } catch (e) {
    console.error('[VCL] 注册自定义组件失败:', def.type, e)
  }
}

function syncMetas(defs: CustomComponentDef[]) {
  customMetas.value = defs.map((d) => ({
    type: d.type,
    label: d.label,
    icon: d.icon,
    category: 'custom' as const,
    defaultProps: d.defaultProps,
  }))
}

/** 启动时加载并注册 */
export function loadCustomComponents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return
    const defs: CustomComponentDef[] = JSON.parse(saved)
    for (const def of defs) registerOne(def)
    syncMetas(defs)
  } catch (e) {
    console.error('[VCL] 加载自定义组件失败', e)
  }
}

/** 保存全部自定义组件定义（持久化 + 重新注册 + 更新物料） */
export function saveCustomComponents(defs: CustomComponentDef[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defs))
  } catch (e) {
    console.error('[VCL] 保存自定义组件失败（可能本地存储已满）:', e)
  }
  for (const def of defs) registerOne(def) // 同名覆盖
  syncMetas(defs)
}

/** 读取当前已保存的定义（供面板编辑） */
export function getCustomDefs(): CustomComponentDef[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []
    return JSON.parse(saved)
  } catch {
    return []
  }
}
