/**
 * 数组型 prop 的结构化编辑声明（设计器 UI 层配置）
 *
 * 这些数组 prop 的元素「字段固定」，适合用结构化表单增删改，
 * 而非手写 JSON。仅服务于属性面板的可视化编辑，不影响
 * components/spec.ts 的 AI 契约单一数据源。
 *
 * key 全局唯一（columns/actions 仅 VTable、options 仅 VSelect、tabs 仅 VTabs），
 * 故按 prop 名索引安全，不存在跨组件同 key 异义冲突。
 *
 * 字段不固定的数组（如 VTable 的 data，任意对象）不在此声明，
 * 继续走 PropertyPanel 的 JSON 弹窗。
 */
export interface ArrayEnumOption {
  value: string
  label: string // 兜底中文；显示时走 t('property.arrayOpt.'+value, label)
}

export interface ArrayFieldDef {
  key: string
  type: 'text' | 'enum'
  /** 字段标题兜底中文；显示时走 t('field.'+key, label) */
  label: string
  placeholder?: string
  /** type === 'enum' 时的可选值 */
  options?: ArrayEnumOption[]
}

export interface ArraySchema {
  /** 分组标题兜底中文；显示时走 t('property.array.'+key, label) */
  label: string
  /** 新增一行时的初始值（须含所有字段） */
  newItem: Record<string, any>
  fields: ArrayFieldDef[]
}

export const arraySchemas: Record<string, ArraySchema> = {
  // 表格列定义
  columns: {
    label: '列配置',
    newItem: { prop: '', label: '', width: '', align: 'left' },
    fields: [
      { key: 'prop', type: 'text', label: '字段名', placeholder: 'name' },
      { key: 'label', type: 'text', label: '列标题', placeholder: '姓名' },
      { key: 'width', type: 'text', label: '宽度', placeholder: '120px' },
      {
        key: 'align', type: 'enum', label: '对齐',
        options: [
          { value: 'left', label: '左' },
          { value: 'center', label: '中' },
          { value: 'right', label: '右' },
        ],
      },
    ],
  },
  // 表格操作按钮
  actions: {
    label: '操作按钮',
    newItem: { label: '', type: 'default' },
    fields: [
      { key: 'label', type: 'text', label: '按钮文字', placeholder: '编辑' },
      {
        key: 'type', type: 'enum', label: '类型',
        options: [
          { value: 'primary', label: '主按钮' },
          { value: 'default', label: '默认' },
          { value: 'danger', label: '危险' },
        ],
      },
    ],
  },
  // 下拉选择选项
  options: {
    label: '选项配置',
    newItem: { value: '', label: '' },
    fields: [
      { key: 'value', type: 'text', label: '值', placeholder: 'opt1' },
      { key: 'label', type: 'text', label: '显示文字', placeholder: '选项一' },
    ],
  },
  // 标签页
  tabs: {
    label: '标签页配置',
    newItem: { label: '', value: '' },
    fields: [
      { key: 'label', type: 'text', label: '显示文字', placeholder: '标签一' },
      { key: 'value', type: 'text', label: '值', placeholder: 'tab1' },
    ],
  },
}
