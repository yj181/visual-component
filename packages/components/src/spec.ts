/**
 * 组件规格（纯数据，无 Vue 依赖）
 *
 * 这是设计器与 AI 之间共享的"组件 API 契约"：
 * - componentMetas：每个组件的 type / 分类 / 默认 props
 * - enumOptions：按 prop 名索引的合法取值表（供属性面板下拉、AI prompt 引导、修复校验共用）
 * - fieldLabels：prop 中文名
 * - containerTypes：可承载 children 的组件类型白名单
 *
 * 同一份规格被三处复用：
 *   1) PropertyPanel 下拉与字段标签
 *   2) AI 服务端 prompt 生成（组件目录）
 *   3) AI 前端 repair 校验修复
 */
import type { ComponentMeta } from '@vcl/renderer'

/** 可承载 children 的容器组件类型 */
export const containerTypes: string[] = [
  'VContainer',
  'VRow',
  'VCol',
  'VForm',
  'VCard',
]

/** 组件元信息表 */
export const componentMetas: ComponentMeta[] = [
  // 基础
  { type: 'VButton', label: '按钮', icon: '🔘', category: 'basic',
    defaultProps: { text: '按钮', type: 'primary', size: 'medium' } },
  { type: 'VText', label: '文本', icon: '📝', category: 'basic',
    defaultProps: { text: '文本内容', tag: 'p', fontSize: '14px', color: 'var(--vcl-text-primary)' } },
  { type: 'VImage', label: '图片', icon: '🖼️', category: 'basic',
    defaultProps: { src: '', width: '200px', alt: '图片', fit: 'cover', radius: '4px' } },
  { type: 'VImageGallery', label: '图片画廊', icon: '🏞️', category: 'basic',
    defaultProps: { size: '120px', gap: '8px', radius: '6px', columns: 3 } },
  { type: 'VTable', label: '表格', icon: '📊', category: 'basic',
    defaultProps: {
      border: true, stripe: true, showPagination: true, total: 30, showIndex: false,
      columns: [
        { prop: 'name', label: '姓名', width: '120px' },
        { prop: 'email', label: '邮箱' },
        { prop: 'role', label: '角色', width: '100px' },
      ],
      data: [
        { name: '张三', email: 'zhangsan@example.com', role: '管理员' },
        { name: '李四', email: 'lisi@example.com', role: '编辑者' },
        { name: '王五', email: 'wangwu@example.com', role: '访客' },
      ],
    } },
  { type: 'VAvatar', label: '头像', icon: '👤', category: 'basic',
    defaultProps: { text: '用户', size: '40px', shape: 'circle', bgColor: 'var(--vcl-color-primary)' } },
  { type: 'VLink', label: '链接', icon: '🔗', category: 'basic',
    defaultProps: { text: '链接', type: 'primary', href: '#' } },
  { type: 'VTag', label: '标签', icon: '🏷️', category: 'basic',
    defaultProps: { text: '标签', type: 'primary', size: 'medium', round: false } },
  { type: 'VDivider', label: '分割线', icon: '➖', category: 'basic',
    defaultProps: { text: '', orientation: 'center', dashed: false } },
  { type: 'VAlert', label: '提示框', icon: '💬', category: 'basic',
    defaultProps: { type: 'info', title: '提示', description: '', closable: false, showIcon: true } },
  { type: 'VCard', label: '卡片', icon: '🃏', category: 'basic',
    defaultProps: { title: '卡片标题', shadow: 'hover', padding: '16px', radius: '8px' } },
  { type: 'VTabs', label: '标签页', icon: '📑', category: 'basic',
    defaultProps: { type: 'line', tabs: [{ label: '标签一', value: 'tab1' }, { label: '标签二', value: 'tab2' }] } },
  { type: 'VModal', label: '弹窗', icon: '🪟', category: 'basic',
    defaultProps: { title: '弹窗', visible: false, width: '500px' } },
  { type: 'VSteps', label: '步骤条', icon: '📍', category: 'basic',
    defaultProps: { active: 1, direction: 'horizontal' } },
  { type: 'VProgress', label: '进度条', icon: '⏳', category: 'basic',
    defaultProps: { percentage: 50, color: 'var(--vcl-color-primary)', showText: true } },
  { type: 'VRating', label: '评分', icon: '⭐', category: 'basic',
    defaultProps: { modelValue: 3, max: 5, size: '20px' } },
  { type: 'VBreadcrumb', label: '面包屑', icon: '🍞', category: 'basic',
    defaultProps: { separator: '/' } },
  // 表单
  { type: 'VInput', label: '输入框', icon: '✏️', category: 'form',
    defaultProps: { label: '', placeholder: '请输入', type: 'text', prop: '' } },
  { type: 'VSelect', label: '下拉选择', icon: '📋', category: 'form',
    defaultProps: { label: '', placeholder: '请选择', options: [], prop: '' } },
  { type: 'VForm', label: '表单容器', icon: '📄', category: 'form',
    defaultProps: { labelWidth: '80px', labelPosition: 'left' } },
  // 布局
  { type: 'VContainer', label: 'Flex容器', icon: '📦', category: 'layout',
    defaultProps: { direction: 'column', gap: '12px', padding: '0' } },
  { type: 'VRow', label: '栅格行', icon: '📐', category: 'layout',
    defaultProps: { gutter: 0, justify: 'flex-start', align: 'top' } },
  { type: 'VCol', label: '栅格列', icon: '📏', category: 'layout',
    defaultProps: { span: 12, offset: 0 } },
]

/** 按 prop 名索引的合法取值表 */
export const enumOptions: Record<string, { value: string | boolean; label: string }[]> = {
  type: [
    { value: 'primary', label: '主按钮' },
    { value: 'success', label: '成功' },
    { value: 'warning', label: '警告' },
    { value: 'danger', label: '危险' },
    { value: 'default', label: '默认' },
  ],
  size: [
    { value: 'small', label: '小' },
    { value: 'medium', label: '中' },
    { value: 'large', label: '大' },
  ],
  tag: [
    { value: 'p', label: '段落' },
    { value: 'span', label: '行内' },
    { value: 'h1', label: '标题1' },
    { value: 'h2', label: '标题2' },
    { value: 'h3', label: '标题3' },
    { value: 'h4', label: '标题4' },
  ],
  direction: [
    { value: 'row', label: '横向' },
    { value: 'column', label: '纵向' },
  ],
  justify: [
    { value: 'flex-start', label: '左对齐' },
    { value: 'flex-end', label: '右对齐' },
    { value: 'center', label: '居中' },
    { value: 'space-between', label: '两端对齐' },
    { value: 'space-around', label: '均匀分布' },
  ],
  align: [
    { value: 'flex-start', label: '顶部' },
    { value: 'center', label: '居中' },
    { value: 'flex-end', label: '底部' },
    { value: 'stretch', label: '拉伸' },
  ],
  fit: [
    { value: 'fill', label: '填充' },
    { value: 'contain', label: '包含' },
    { value: 'cover', label: '裁剪' },
    { value: 'none', label: '原始' },
    { value: 'scale-down', label: '缩小' },
  ],
  shape: [
    { value: 'circle', label: '圆形' },
    { value: 'square', label: '方形' },
  ],
  dashed: [
    { value: true, label: '虚线' },
    { value: false, label: '实线' },
  ],
  closable: [
    { value: true, label: '可关闭' },
    { value: false, label: '不可关闭' },
  ],
  showIcon: [
    { value: true, label: '显示图标' },
    { value: false, label: '隐藏图标' },
  ],
  shadow: [
    { value: 'always', label: '常显' },
    { value: 'hover', label: '悬停' },
    { value: 'never', label: '不显示' },
  ],
  underline: [
    { value: true, label: '下划线' },
    { value: false, label: '无下划线' },
  ],
  block: [
    { value: true, label: '块级' },
    { value: false, label: '行内' },
  ],
  clearable: [
    { value: true, label: '可清空' },
    { value: false, label: '不可清空' },
  ],
  disabled: [
    { value: true, label: '禁用' },
    { value: false, label: '启用' },
  ],
  readonly: [
    { value: true, label: '只读' },
    { value: false, label: '可编辑' },
  ],
}

/** 字段中文映射 */
export const fieldLabels: Record<string, string> = {
  text: '文本',
  type: '类型',
  size: '尺寸',
  label: '标签',
  placeholder: '占位符',
  disabled: '禁用',
  readonly: '只读',
  clearable: '可清空',
  src: '图片地址',
  alt: '替代文本',
  width: '宽度',
  height: '高度',
  fit: '填充方式',
  radius: '圆角',
  fontSize: '字号',
  color: '颜色',
  align: '对齐',
  tag: '标签类型',
  direction: '方向',
  justify: '主轴对齐',
  alignItems: '交叉轴对齐',
  gap: '间距',
  padding: '内边距',
  labelWidth: '标签宽度',
  labelPosition: '标签位置',
  block: '块级按钮',
  dashed: '虚线',
  title: '标题',
  description: '描述',
  closable: '可关闭',
  showIcon: '显示图标',
  shadow: '阴影',
  bgColor: '背景色',
  shape: '形状',
  underline: '下划线',
  href: '链接地址',
  target: '打开方式',
  icon: '图标',
  name: '名称',
  value: '值',
  options: '选项列表',
  tabs: '标签配置',
  orientation: '文字位置',
  activeTab: '当前标签',
  visible: '可见',
}

/** 聚合规格对象（供 AI prompt 与 repair 复用） */
export interface ComponentSpec {
  metas: ComponentMeta[]
  enumOptions: Record<string, { value: string | boolean; label: string }[]>
  fieldLabels: Record<string, string>
  containerTypes: string[]
}

export const componentSpec: ComponentSpec = {
  metas: componentMetas,
  enumOptions,
  fieldLabels,
  containerTypes,
}
