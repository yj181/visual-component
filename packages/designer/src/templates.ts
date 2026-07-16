/**
 * 预置页面模板
 */
import type { SchemaNode } from '@vcl/renderer'

export interface TemplateItem {
  id: string
  name: string
  icon: string
  description: string
  schema: SchemaNode
}

/** 登录页模板 */
const loginPage: TemplateItem = {
  id: 'login',
  name: '登录页',
  icon: '🔐',
  description: '用户名密码登录表单',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '16px', padding: '40px', justify: 'center', align: 'center' },
    children: [
      { id: 'title', type: 'VText', props: { text: '欢迎登录', tag: 'h2', fontSize: '28px', color: 'var(--vcl-text-primary)' } },
      { id: 'desc', type: 'VText', props: { text: '请输入您的账号信息', fontSize: '14px', color: 'var(--vcl-text-secondary)' } },
      {
        id: 'form', type: 'VForm', props: { labelWidth: '0px' },
        children: [
          { id: 'username', type: 'VInput', props: { placeholder: '用户名/邮箱', clearable: true } },
          { id: 'password', type: 'VInput', props: { placeholder: '密码', type: 'password' } },
        ],
      },
      { id: 'loginBtn', type: 'VButton', props: { text: '登 录', type: 'primary', size: 'large', block: true } },
      { id: 'divider', type: 'VDivider', props: { text: '或' } },
      { id: 'register', type: 'VLink', props: { text: '注册新账号', type: 'primary' } },
    ],
  },
}

/** 用户列表页模板 */
const userListPage: TemplateItem = {
  id: 'user-list',
  name: '用户列表',
  icon: '👥',
  description: '搜索 + 列表 + 操作按钮',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '20px', padding: '24px' },
    children: [
      { id: 'title', type: 'VText', props: { text: '用户管理', tag: 'h2', fontSize: '24px' } },
      {
        id: 'toolbar', type: 'VContainer',
        props: { direction: 'row', gap: '12px', align: 'center' },
        children: [
          { id: 'search', type: 'VInput', props: { placeholder: '搜索用户...', clearable: true } },
          { id: 'addBtn', type: 'VButton', props: { text: '新增用户', type: 'primary' } },
        ],
      },
      // 模拟列表项
      { id: 'list', type: 'VContainer', props: { direction: 'column', gap: '8px' }, children: [
        { id: 'alert', type: 'VAlert', props: { type: 'info', title: '提示', description: '列表数据需绑定接口', closable: true, showIcon: true } },
        { id: 'card1', type: 'VCard', props: { title: '张三 · 管理员' }, children: [
          { id: 'card1-body', type: 'VContainer', props: { direction: 'column', gap: '8px' }, children: [
            { id: 'c1-email', type: 'VText', props: { text: '📧 zhangsan@example.com', fontSize: '14px', color: 'var(--vcl-text-regular)' } },
            { id: 'c1-actions', type: 'VContainer', props: { direction: 'row', gap: '8px', justify: 'flex-end' }, children: [
              { id: 'c1-edit', type: 'VButton', props: { text: '编辑', type: 'default', size: 'small' } },
              { id: 'c1-del', type: 'VButton', props: { text: '删除', type: 'danger', size: 'small' } },
            ]},
          ]},
        ]},
        { id: 'card2', type: 'VCard', props: { title: '李四 · 编辑者' }, children: [
          { id: 'card2-body', type: 'VContainer', props: { direction: 'column', gap: '8px' }, children: [
            { id: 'c2-email', type: 'VText', props: { text: '📧 lisi@example.com', fontSize: '14px', color: 'var(--vcl-text-regular)' } },
            { id: 'c2-actions', type: 'VContainer', props: { direction: 'row', gap: '8px', justify: 'flex-end' }, children: [
              { id: 'c2-edit', type: 'VButton', props: { text: '编辑', type: 'default', size: 'small' } },
              { id: 'c2-del', type: 'VButton', props: { text: '删除', type: 'danger', size: 'small' } },
            ]},
          ]},
        ]},
      ]},
    ],
  },
}

/** 详情页模板 */
const detailPage: TemplateItem = {
  id: 'detail',
  name: '详情页',
  icon: '📋',
  description: '头部信息 + Tab 标签页 + 表单',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '20px', padding: '24px' },
    children: [
      {
        id: 'header', type: 'VContainer',
        props: { direction: 'row', gap: '16px', align: 'center' },
        children: [
          { id: 'avatar', type: 'VAvatar', props: { text: '张', size: '48px', bgColor: 'var(--vcl-color-primary)' } },
          { id: 'info', type: 'VContainer', props: { direction: 'column', gap: '4px' }, children: [
            { id: 'name', type: 'VText', props: { text: '张三', tag: 'h3', fontSize: '20px' } },
            { id: 'role', type: 'VText', props: { text: '管理员', fontSize: '14px', color: 'var(--vcl-text-secondary)' } },
          ]},
        ],
      },
      { id: 'divider1', type: 'VDivider', props: {} },
      { id: 'tabs', type: 'VTabs', props: { tabs: [{ label: '基本信息', value: 'basic' }, { label: '安全设置', value: 'security' }] } },
      { id: 'detailForm', type: 'VForm', props: { labelWidth: '100px' }, children: [
        { id: 'df-name', type: 'VInput', props: { label: '姓名', placeholder: '请输入' } },
        { id: 'df-email', type: 'VInput', props: { label: '邮箱', placeholder: '请输入', type: 'email' } },
        { id: 'df-save', type: 'VButton', props: { text: '保存', type: 'primary' } },
      ]},
    ],
  },
}

/** 仪表盘模板 */
const dashboardPage: TemplateItem = {
  id: 'dashboard',
  name: '仪表盘',
  icon: '📊',
  description: '统计卡片 + 提示框',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '20px', padding: '24px' },
    children: [
      { id: 'title', type: 'VText', props: { text: '数据仪表盘', tag: 'h2', fontSize: '24px' } },
      { id: 'alert', type: 'VAlert', props: { type: 'success', title: '系统正常', description: '所有服务运行正常', closable: true } },
      {
        id: 'cards', type: 'VContainer',
        props: { direction: 'row', gap: '16px' },
        children: [
          { id: 'card1', type: 'VCard', props: { title: '用户数' }, children: [
            { id: 'card1-val', type: 'VText', props: { text: '12,345', tag: 'h2', fontSize: '32px', color: 'var(--vcl-color-primary)', align: 'center' } },
          ]},
          { id: 'card2', type: 'VCard', props: { title: '订单数' }, children: [
            { id: 'card2-val', type: 'VText', props: { text: '8,901', tag: 'h2', fontSize: '32px', color: 'var(--vcl-color-success)', align: 'center' } },
          ]},
          { id: 'card3', type: 'VCard', props: { title: '收入' }, children: [
            { id: 'card3-val', type: 'VText', props: { text: '¥123,456', tag: 'h2', fontSize: '32px', color: 'var(--vcl-color-warning)', align: 'center' } },
          ]},
        ],
      },
    ],
  },
}

/** 电商首页模板 */
const ecommercePage: TemplateItem = {
  id: 'ecommerce',
  name: '电商首页',
  icon: '🛒',
  description: '轮播 + 分类 + 商品卡片',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '24px', padding: '24px' },
    children: [
      { id: 'alert', type: 'VAlert', props: { type: 'warning', title: '🔥 限时特惠', description: '全场商品满200减50，限时3天！', closable: true } },
      { id: 'gallery', type: 'VImageGallery', props: { size: '180px', columns: 3, gap: '12px' } },
      { id: 'd1', type: 'VDivider', props: { text: '热门商品' } },
      {
        id: 'products', type: 'VContainer',
        props: { direction: 'row', gap: '16px' },
        children: [
          { id: 'p1', type: 'VCard', props: { title: '商品A', shadow: 'hover' }, children: [
            { id: 'p1-price', type: 'VText', props: { text: '¥99.00', fontSize: '20px', color: 'var(--vcl-color-danger)' } },
            { id: 'p1-rating', type: 'VRating', props: { modelValue: 4, max: 5, size: '16px' } },
            { id: 'p1-btn', type: 'VButton', props: { text: '加入购物车', type: 'danger', block: true } },
          ]},
          { id: 'p2', type: 'VCard', props: { title: '商品B', shadow: 'hover' }, children: [
            { id: 'p2-price', type: 'VText', props: { text: '¥199.00', fontSize: '20px', color: 'var(--vcl-color-danger)' } },
            { id: 'p2-rating', type: 'VRating', props: { modelValue: 5, max: 5, size: '16px' } },
            { id: 'p2-btn', type: 'VButton', props: { text: '加入购物车', type: 'danger', block: true } },
          ]},
          { id: 'p3', type: 'VCard', props: { title: '商品C', shadow: 'hover' }, children: [
            { id: 'p3-price', type: 'VText', props: { text: '¥59.00', fontSize: '20px', color: 'var(--vcl-color-danger)' } },
            { id: 'p3-rating', type: 'VRating', props: { modelValue: 3, max: 5, size: '16px' } },
            { id: 'p3-btn', type: 'VButton', props: { text: '加入购物车', type: 'danger', block: true } },
          ]},
        ],
      },
      { id: 'progress', type: 'VProgress', props: { percentage: 78, color: 'var(--vcl-color-danger)', showText: true } },
    ],
  },
}

/** 博客文章模板 */
const blogPage: TemplateItem = {
  id: 'blog',
  name: '博客文章',
  icon: '📰',
  description: '文章标题 + 正文 + 侧边栏',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '20px', padding: '24px' },
    children: [
      { id: 'breadcrumb', type: 'VBreadcrumb', props: { separator: '>' } },
      { id: 'title', type: 'VText', props: { text: '如何搭建低代码平台', tag: 'h1', fontSize: '28px', color: 'var(--vcl-text-primary)' } },
      { id: 'meta', type: 'VContainer', props: { direction: 'row', gap: '12px', align: 'center' }, children: [
        { id: 'avatar', type: 'VAvatar', props: { text: '博', size: '32px', bgColor: 'var(--vcl-color-success)' } },
        { id: 'author', type: 'VText', props: { text: '张三 · 2024-01-15', fontSize: '13px', color: 'var(--vcl-text-secondary)' } },
        { id: 'tag', type: 'VTag', props: { text: '技术分享', type: 'primary', size: 'small' } },
      ]},
      { id: 'divider', type: 'VDivider', props: {} },
      { id: 'body', type: 'VContainer', props: { direction: 'column', gap: '16px' }, children: [
        { id: 'p1', type: 'VText', props: { text: '低代码平台是近年来兴起的一种开发模式，它通过可视化的方式让非开发人员也能快速构建应用程序。', fontSize: '15px', color: 'var(--vcl-text-regular)' } },
        { id: 'p2', type: 'VText', props: { text: '核心能力包括：组件库、Schema 协议、渲染引擎、可视化设计器。', fontSize: '15px', color: 'var(--vcl-text-regular)' } },
        { id: 'steps', type: 'VSteps', props: { active: 2, steps: [
          { title: '需求分析', description: '确定平台定位' },
          { title: '架构设计', description: '设计核心模块' },
          { title: '开发实现', description: '逐步迭代' },
        ]}},
        { id: 'rating', type: 'VContainer', props: { direction: 'row', gap: '12px', align: 'center' }, children: [
          { id: 'rating-label', type: 'VText', props: { text: '文章评分:', fontSize: '14px' } },
          { id: 'rating-stars', type: 'VRating', props: { modelValue: 5, max: 5, size: '20px' } },
        ]},
      ]},
    ],
  },
}

/** 个人中心模板 */
const profilePage: TemplateItem = {
  id: 'profile',
  name: '个人中心',
  icon: '👤',
  description: '头像 + 信息表单 + 安全设置',
  schema: {
    id: 'root', type: 'VContainer',
    props: { direction: 'column', gap: '24px', padding: '24px' },
    children: [
      { id: 'title', type: 'VText', props: { text: '个人中心', tag: 'h2', fontSize: '24px' } },
      {
        id: 'header', type: 'VCard', props: { title: '基本信息', shadow: 'hover' },
        children: [
          { id: 'avatar-row', type: 'VContainer', props: { direction: 'row', gap: '16px', align: 'center' }, children: [
            { id: 'avatar', type: 'VAvatar', props: { text: 'U', size: '64px', bgColor: 'var(--vcl-color-primary)' } },
            { id: 'name', type: 'VText', props: { text: '用户名', tag: 'h3', fontSize: '20px' } },
          ]},
        ],
      },
      { id: 'form', type: 'VForm', props: { labelWidth: '100px' }, children: [
        { id: 'f-name', type: 'VInput', props: { label: '昵称', placeholder: '请输入昵称' } },
        { id: 'f-email', type: 'VInput', props: { label: '邮箱', placeholder: '请输入邮箱', type: 'email' } },
        { id: 'f-phone', type: 'VInput', props: { label: '手机号', placeholder: '请输入手机号', type: 'tel' } },
        { id: 'f-save', type: 'VButton', props: { text: '保存修改', type: 'primary', size: 'large' } },
      ]},
      { id: 'divider', type: 'VDivider', props: { text: '安全设置' } },
      { id: 'alert', type: 'VAlert', props: { type: 'info', title: '密码安全', description: '建议定期修改密码，保护账号安全', closable: true } },
      { id: 'pwd-form', type: 'VForm', props: { labelWidth: '100px' }, children: [
        { id: 'pwd-old', type: 'VInput', props: { label: '旧密码', type: 'password' } },
        { id: 'pwd-new', type: 'VInput', props: { label: '新密码', type: 'password' } },
        { id: 'pwd-save', type: 'VButton', props: { text: '修改密码', type: 'warning' } },
      ]},
    ],
  },
}

/** 所有模板列表 */
export const templates: TemplateItem[] = [
  loginPage,
  userListPage,
  detailPage,
  dashboardPage,
  ecommercePage,
  blogPage,
  profilePage,
]

/** 按 ID 查找模板 */
export function getTemplate(id: string): TemplateItem | undefined {
  return templates.find(t => t.id === id)
}
