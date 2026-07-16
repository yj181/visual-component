/**
 * Schema 类型定义
 */

/** 单个组件节点描述 */
export interface SchemaNode {
  /** 唯一标识 */
  id: string
  /** 组件类型名称，对应 registry 中的 key */
  type: string
  /** 组件 props */
  props?: Record<string, any>
  /** 内联样式 */
  style?: Record<string, string | number>
  /** 子节点（仅容器组件） */
  children?: SchemaNode[]
  /** 事件绑定 */
  events?: Record<string, string>
  /** 表单字段名，用于 VForm 内数据绑定 */
  prop?: string
  /** CSS 类名 */
  className?: string
  /** 数据绑定：prop 名 → 页面 state 路径（如 { data: 'users', text: 'title' }） */
  bindings?: Record<string, string>
}

/** 完整页面 Schema */
export interface PageSchema {
  id: string
  type: string
  props?: Record<string, any>
  style?: Record<string, string | number>
  children?: SchemaNode[]
}

/** 组件元信息（用于设计器物料面板） */
export interface ComponentMeta {
  /** 组件类型名 */
  type: string
  /** 显示名称 */
  label: string
  /** 图标（可选） */
  icon?: string
  /** 分类 */
  category: 'basic' | 'form' | 'layout' | 'custom'
  /** 默认 props */
  defaultProps?: Record<string, any>
}
