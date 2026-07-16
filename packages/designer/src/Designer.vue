<script setup lang="ts">
/**
 * Designer - 主设计器组件
 * 组装物料面板、画布、属性面板
 */
import type { SchemaNode } from '@vcl/renderer'
import { ref, computed, watch, provide, reactive, nextTick } from 'vue'
import { DynamicRenderer } from '@vcl/renderer'
import { componentRegistry, componentMetas, containerTypes, initTheme, setTheme } from '@vcl/components'
import type { ThemeName } from '@vcl/components'
import MaterialPanel from './MaterialPanel.vue'
import Canvas from './Canvas.vue'
import PropertyPanel from './PropertyPanel.vue'
import Toolbar from './Toolbar.vue'
import TreeNodeFlat from './TreeNodeFlat.vue'
import ShortcutsPanel from './ShortcutsPanel.vue'
import PageSettings from './PageSettings.vue'
import AIPanel from './AIPanel.vue'
import StatePanel from './StatePanel.vue'
import PageManager from './PageManager.vue'
import CustomPanel from './CustomPanel.vue'
import { loadCustomComponents } from './customRegistry'
import { repairNodes } from './ai/repair'
import { templates } from './templates'
import { generateVueCode } from './codeGenerator'
import { generateHtml } from './htmlGenerator'
import { useI18n, initLocale } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()
// 初始化持久化语言（在加载页面/历史之前）
initLocale()

// 提供组件注册表给渲染引擎
provide<Map<string, any>>('componentRegistry', componentRegistry)

// 页面级共享数据状态（组件间数据绑定）
const STORAGE_STATE = 'vcl-page-state'
const pageState = reactive<Record<string, any>>({})
provide('vclPageState', pageState)

function loadPageState() {
  try {
    const saved = localStorage.getItem(STORAGE_STATE)
    if (saved) {
      const seed = JSON.parse(saved)
      Object.keys(pageState).forEach((k) => delete pageState[k])
      Object.assign(pageState, seed)
    }
  } catch (e) {
    console.warn('[VCL] 读取页面状态失败:', e)
  }
}
function applyPageState(seed: Record<string, any>) {
  Object.keys(pageState).forEach((k) => delete pageState[k])
  Object.assign(pageState, seed)
  try {
    localStorage.setItem(STORAGE_STATE, JSON.stringify(seed))
  } catch (e) {
    console.warn('[VCL] 保存页面状态失败（本地存储可能已满）:', e)
  }
}
loadPageState()
// 状态面板
const showStatePanel = ref(false)
// 页面管理面板
const showPageManager = ref(false)
// 自定义组件面板
const showCustomPanel = ref(false)

// 模板相关
const showTemplates = ref(false)
// 代码生成
const showCode = ref(false)
const generatedCode = ref('')
// 节点树
const showTree = ref(false)
// AI 面板
const showAI = ref(false)
// 快捷键面板
const showShortcuts = ref(false)
// 页面设置
const showPageSettings = ref(false)
const pageSettings = ref({
  title: t('designer.pageTitleDefault'),
  backgroundColor: '#ffffff',
  pageWidth: '100%',
  padding: '0',
})
// 主题（启动时应用持久化主题）
const currentTheme = ref<ThemeName>(initTheme())
function onThemeChange(theme: ThemeName) {
  currentTheme.value = theme
  setTheme(theme)
}
// URL 导入
const showUrlImport = ref(false)
const importUrl = ref('')

// 多页面管理
interface VclPage {
  id: string
  name: string
  schema: SchemaNode | null
}
const STORAGE_PAGES = 'vcl-pages'
const STORAGE_PAGES_LEGACY = 'vcl-designer-schema'
const pages = ref<VclPage[]>([])
const activePageId = ref<string>('')
let pageCounter = 0
function genPageId() {
  return `page-${Date.now()}-${++pageCounter}`
}
const activePage = computed(() => pages.value.find((p) => p.id === activePageId.value) || null)

// 页面 Schema（代理当前活动页）
const schema = computed<SchemaNode | null>({
  get: () => activePage.value?.schema ?? null,
  set: (v) => {
    if (activePage.value) activePage.value.schema = v
  },
})
// 当前选中的节点 ID
const selectedId = ref<string | null>(null)

// 撤销/重做
const history = ref<SchemaNode[]>([])
const historyIndex = ref(-1)
const MAX_HISTORY = 50

/** 保存快照到历史 */
function pushHistory() {
  if (!schema.value) return
  // 截断当前位置之后的历史
  if (historyIndex.value < history.value.length - 1) {
    history.value = history.value.slice(0, historyIndex.value + 1)
  }
  history.value.push(JSON.parse(JSON.stringify(schema.value)))
  if (history.value.length > MAX_HISTORY) {
    history.value.shift()
  } else {
    historyIndex.value++
  }
}

/** 从历史恢复 */
function restoreFromHistory(index: number) {
  if (index < 0 || index >= history.value.length) return
  isRestoring = true
  historyIndex.value = index
  schema.value = JSON.parse(JSON.stringify(history.value[index]))
  selectedId.value = null
  // watch 是异步触发的，延后解除标志，避免 undo/redo 自身被误记入历史
  nextTick(() => {
    isRestoring = false
  })
}

function undo() {
  if (historyIndex.value > 0) {
    restoreFromHistory(historyIndex.value - 1)
  }
}

function redo() {
  if (historyIndex.value < history.value.length - 1) {
    restoreFromHistory(historyIndex.value + 1)
  }
}

/** 判断事件目标是否为可编辑控件（输入框/文本域/下拉/可编辑区域） */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

/** 键盘快捷键 */
function onKeyDown(e: KeyboardEvent) {
  // 在输入框等可编辑控件中，Delete/撤销重做交给控件自身处理，避免劫持用户输入
  if (isEditableTarget(e.target)) return
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
    e.preventDefault()
    undo()
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Z' && e.shiftKey) {
    e.preventDefault()
    redo()
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
    e.preventDefault()
    redo()
  }
  if (e.key === 'Delete' && selectedId.value) {
    onDelete(selectedId.value)
  }
  if (e.key === 'Escape') {
    showTemplates.value = false
    showPreview.value = false
    showCode.value = false
    showShortcuts.value = false
    showAI.value = false
    showStatePanel.value = false
    selectedId.value = null
  }
}

/** 从本地存储加载页面（含老单页数据迁移） */
function loadPages() {
  try {
    const saved = localStorage.getItem(STORAGE_PAGES)
    if (saved) {
      const data = JSON.parse(saved)
      if (Array.isArray(data.pages) && data.pages.length) {
        pages.value = data.pages
        activePageId.value = data.pages.find((p) => p.id === data.activeId)
          ? data.activeId
          : data.pages[0].id
        return
      }
    }
  } catch (e) {
    console.warn('[VCL] 读取页面数据失败:', e)
  }
  // 迁移旧的单页存储
  try {
    const old = localStorage.getItem(STORAGE_PAGES_LEGACY)
    if (old) {
      const s = JSON.parse(old)
      pages.value = [{ id: genPageId(), name: t('designer.pageN', { n: 1 }), schema: s }]
      activePageId.value = pages.value[0].id
      return
    }
  } catch (e) {
    console.warn('[VCL] 读取旧版页面数据失败:', e)
  }
  // 全新
  pages.value = [{ id: genPageId(), name: t('designer.pageN', { n: 1 }), schema: null }]
  activePageId.value = pages.value[0].id
}

/** 保存全部页面到本地存储 */
function saveAll() {
  try {
    localStorage.setItem(STORAGE_PAGES, JSON.stringify({
      version: 1,
      pages: pages.value,
      activeId: activePageId.value,
    }))
  } catch (e) {
    console.warn('[VCL] 保存页面失败（本地存储可能已满）:', e)
    alert(t('designer.saveFailQuota'))
  }
}

// 页面操作
function addPage() {
  const name = t('designer.pageN', { n: pages.value.length + 1 })
  const page: VclPage = { id: genPageId(), name, schema: null }
  pages.value.push(page)
  setActivePage(page.id)
}

function renamePage(id: string, name: string) {
  const p = pages.value.find((x) => x.id === id)
  if (p) p.name = name || p.name
}

function removePage(id: string) {
  if (pages.value.length <= 1) return // 至少保留一页
  const idx = pages.value.findIndex((x) => x.id === id)
  if (idx === -1) return
  pages.value.splice(idx, 1)
  if (activePageId.value === id) {
    setActivePage(pages.value[Math.min(idx, pages.value.length - 1)].id)
  }
}

/** 切换活动页（重置历史栈为该页基线） */
function setActivePage(id: string) {
  if (id === activePageId.value) return
  isRestoring = true
  activePageId.value = id
  selectedId.value = null
  resetHistoryForCurrent()
  // watch 是异步触发的，延后解除标志，避免切页被误记入历史
  nextTick(() => {
    isRestoring = false
  })
}

/** 以当前页 schema 为基线重置历史栈 */
function resetHistoryForCurrent() {
  history.value = schema.value ? [JSON.parse(JSON.stringify(schema.value))] : []
  historyIndex.value = schema.value ? 0 : -1
}

// 自动保存 + 历史记录
let isRestoring = false
watch(schema, () => {
  saveAll()
  if (!isRestoring) {
    pushHistory()
  }
}, { deep: true })

// 组件加载时恢复页面
loadPages()
// 加载自定义组件注册表
loadCustomComponents()
// 初始化历史快照为当前页基线
resetHistoryForCurrent()

let idCounter = 0
function generateId() {
  return `node-${Date.now()}-${++idCounter}`
}

/** 递归查找节点 */
function findNode(node: SchemaNode, id: string): SchemaNode | null {
  if (node.id === id) return node
  if (node.children) {
    for (const child of node.children) {
      const found = findNode(child, id)
      if (found) return found
    }
  }
  return null
}

// 选中的节点对象（响应式计算）
const selectedNode = computed(() => {
  if (!selectedId.value || !schema.value) return null
  return findNode(schema.value, selectedId.value)
})

/** 从物料面板拖入组件（按类型名创建） */
function onAddFromMaterial(type: string) {
  const meta = componentMetas.find(m => m.type === type)
  if (!meta) return

  const node: SchemaNode = {
    id: generateId(),
    type: meta.type,
    props: { ...meta.defaultProps },
    children: meta.type === 'VContainer' ? [] : undefined,
  }
  onAddNode(node)
}

/** 从物料面板添加新节点（完整 SchemaNode） */
function onAddNode(node: SchemaNode) {
  if (!schema.value) {
    schema.value = node
    return
  }
  // 如果选中了一个容器节点，添加为其子节点
  if (selectedId.value) {
    const target = findNode(schema.value, selectedId.value)
    if (target && Array.isArray(target.children)) {
      target.children.push(node)
      selectedId.value = node.id
      return
    }
  }
  // 默认添加到根节点的 children
  if (!Array.isArray(schema.value.children)) {
    schema.value.children = []
  }
  schema.value.children.push(node)
  selectedId.value = node.id
}

/** 用一个 VContainer 包裹若干节点（用于多节点归并到根） */
function wrapContainer(children: SchemaNode[]): SchemaNode {
  return {
    id: generateId(),
    type: 'VContainer',
    props: { direction: 'column', gap: '12px' },
    children,
  }
}

/** 查找某 id 的父节点及其在父 children 中的下标 */
function findParentAndIndex(root: SchemaNode, id: string): { parent: SchemaNode; index: number } | null {
  if (root.children) {
    const idx = root.children.findIndex((c) => c.id === id)
    if (idx !== -1) return { parent: root, index: idx }
    for (const child of root.children) {
      const found = findParentAndIndex(child, id)
      if (found) return found
    }
  }
  return null
}

/** 查找某 id 的父节点（根节点返回 null） */
function findParentNode(root: SchemaNode, id: string): SchemaNode | null {
  const found = findParentAndIndex(root, id)
  return found ? found.parent : null
}

/** 应用 AI 生成结果到画布（享撤销重做：同步变更会合并为一次历史快照） */
function onApplyAI(nodes: SchemaNode[], mode: 'generate' | 'rewrite') {
  if (!nodes.length) return
  if (mode === 'rewrite') {
    const id = selectedId.value
    if (!id || !schema.value) return
    if (schema.value.id === id) {
      // 替换根节点
      schema.value = nodes.length === 1 ? nodes[0] : wrapContainer(nodes)
    } else {
      const found = findParentAndIndex(schema.value, id)
      if (found) found.parent.children!.splice(found.index, 1, ...nodes)
    }
    selectedId.value = null
  } else {
    // 生成：追加到画布根部
    if (!schema.value) {
      schema.value = nodes.length === 1 ? nodes[0] : wrapContainer(nodes)
    } else if (containerTypes.includes(schema.value.type)) {
      if (!Array.isArray(schema.value.children)) schema.value.children = []
      schema.value.children.push(...nodes)
    } else {
      // 根节点不是容器 → 包一层
      schema.value = wrapContainer([schema.value, ...nodes])
    }
    selectedId.value = null
  }
}

/** 选中节点 */
function onSelect(id: string | null) {
  selectedId.value = id
}

/** 删除节点 */
function onDelete(id: string) {
  if (!schema.value) return
  if (schema.value.id === id) {
    schema.value = null
    selectedId.value = null
    return
  }
  removeFromParent(schema.value, id)
  selectedId.value = null
}

/** 更新节点 props */
function onUpdateProps(id: string, newProps: Record<string, any>) {
  if (!schema.value) return
  const node = findNode(schema.value, id)
  if (node) {
    node.props = newProps
  }
}

/** 更新节点 events */
function onUpdateEvents(id: string, newEvents: Record<string, string>) {
  if (!schema.value) return
  const node = findNode(schema.value, id)
  if (node) {
    node.events = newEvents
  }
}

/** 更新节点数据绑定 */
function onUpdateBindings(id: string, bindings: Record<string, string>) {
  if (!schema.value) return
  const node = findNode(schema.value, id)
  if (node) {
    node.bindings = Object.keys(bindings).length ? bindings : undefined
  }
}

/** 移动节点（拖拽排序） */
function onMove(fromId: string, toId: string) {
  if (!schema.value) return
  const fromNode = findNode(schema.value, fromId)
  const toNode = findNode(schema.value, toId)
  if (!fromNode || !toNode) return
  // 防止循环嵌套
  if (isDescendant(fromNode, toNode)) return
  // 从原位置移除
  removeFromParent(schema.value, fromId)
  // 添加到目标节点的 children
  if (!Array.isArray(toNode.children)) {
    toNode.children = []
  }
  toNode.children.push(fromNode)
}

/** 检查 target 是否是 source 的后代 */
function isDescendant(source: SchemaNode, target: SchemaNode): boolean {
  if (!source.children) return false
  for (const child of source.children) {
    if (child.id === target.id) return true
    if (isDescendant(child, target)) return true
  }
  return false
}

/** 从父节点中移除指定 ID 的节点 */
function removeFromParent(root: SchemaNode, id: string): boolean {
  if (root.children) {
    const idx = root.children.findIndex(c => c.id === id)
    if (idx !== -1) {
      root.children.splice(idx, 1)
      return true
    }
    for (const child of root.children) {
      if (removeFromParent(child, id)) return true
    }
  }
  return false
}

/** 导入 JSON Schema */
function onImport(newSchema: SchemaNode) {
  schema.value = newSchema
  selectedId.value = null
}

/** 加载模板 */
function loadTemplate(templateId: string) {
  const template = templates.find(t => t.id === templateId)
  if (!template) return
  // 深拷贝避免修改模板原数据
  schema.value = JSON.parse(JSON.stringify(template.schema))
  selectedId.value = null
  showTemplates.value = false
}

/** 清空画布 */
function onClear() {
  schema.value = null
  selectedId.value = null
}

// 剪贴板
const clipboard = ref<SchemaNode | null>(null)

/** 复制节点 */
function onCopyNode(id: string) {
  if (!schema.value) return
  const node = findNode(schema.value, id)
  if (node) {
    clipboard.value = JSON.parse(JSON.stringify(node))
  }
}

/** 复制为新节点（插入到同级末尾） */
function onDuplicateNode(id: string) {
  if (!schema.value) return
  const node = findNode(schema.value, id)
  if (!node) return
  const dup = JSON.parse(JSON.stringify(node))
  dup.id = generateId()
  // 重置所有子节点 ID
  resetIds(dup)
  // 插入到同级
  const parent = findParentNode(schema.value, id)
  if (parent?.children) {
    parent.children.push(dup)
  } else if (schema.value.id === id) {
    // 如果是根节点
    const newRoot: SchemaNode = {
      id: generateId(),
      type: 'VContainer',
      props: { direction: 'column', gap: '12px' },
      children: [JSON.parse(JSON.stringify(schema.value)), dup],
    }
    schema.value = newRoot
  }
}

function resetIds(node: SchemaNode) {
  node.id = generateId()
  if (node.children) {
    node.children.forEach(c => resetIds(c))
  }
}

/** 粘贴节点 */
function onPasteNode() {
  if (!clipboard.value || !schema.value) return
  const pasted = JSON.parse(JSON.stringify(clipboard.value))
  resetIds(pasted)
  // 粘贴为选中节点的兄弟
  if (selectedId.value) {
    const parent = findParentNode(schema.value, selectedId.value)
    if (parent?.children) {
      parent.children.push(pasted)
      return
    }
    // 选中根节点（无父）：贴入根的 children
    const target = findNode(schema.value, selectedId.value)
    if (target && Array.isArray(target.children)) {
      target.children.push(pasted)
      return
    }
  }
  if (!Array.isArray(schema.value.children)) schema.value.children = []
  schema.value.children.push(pasted)
}

/** 预览 */
const showPreview = ref(false)
const previewDevice = ref<'desktop' | 'tablet' | 'mobile'>('desktop')

const deviceWidths: Record<string, number> = {
  desktop: 0,
  tablet: 768,
  mobile: 375,
}

const deviceLabels = computed<Record<string, string>>(() => ({
  desktop: t('designer.deviceDesktopLabel'),
  tablet: t('designer.deviceTabletLabel'),
  mobile: t('designer.deviceMobileLabel'),
}))

function onPreview() {
  if (!schema.value) return
  previewDevice.value = 'desktop'
  showPreview.value = true
}

/** 生成代码 */
function onGenerateCode() {
  if (!schema.value) return
  generatedCode.value = generateVueCode(schema.value)
  showCode.value = true
}

function copyCode() {
  navigator.clipboard.writeText(generatedCode.value)
}

/** 导出 HTML */
function exportHtml() {
  if (!schema.value) return
  const html = generateHtml(schema.value, 'VCL Page')
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'page.html'
  a.click()
  URL.revokeObjectURL(url)
}

/** 从 URL 导入 */
async function importFromUrl() {
  if (!importUrl.value) return
  try {
    const res = await fetch(importUrl.value)
    const data = await res.json()
    // 外部 schema 不可信：强制走 repair 清洗后再接入画布
    // （降级未知类型、重生成 id 避免冲突、清非容器 children、补默认 props）
    const nodes = repairNodes(data)
    if (!nodes.length) {
      alert(t('designer.invalidSchema'))
      return
    }
    schema.value = nodes.length === 1 ? nodes[0] : wrapContainer(nodes)
    selectedId.value = null
    showUrlImport.value = false
    importUrl.value = ''
  } catch (e: any) {
    alert(t('designer.importFail', { msg: e.message }))
  }
}

// 内联弹窗无障碍（focus trap + Esc + 焦点还原）。
// 子组件弹窗（AIPanel/StatePanel/PageManager/PageSettings/CustomPanel/ShortcutsPanel）
// 各自内部调用 useModalA11y，这里只处理 Designer 内联的 4 个。
useModalA11y(showPreview, () => (showPreview.value = false))
useModalA11y(showCode, () => (showCode.value = false))
useModalA11y(showTemplates, () => (showTemplates.value = false))
useModalA11y(showUrlImport, () => (showUrlImport.value = false))
</script>

<template>
  <div class="vcl-designer" @keydown="onKeyDown" tabindex="0">
    <Toolbar
      :schema="schema"
      :can-undo="historyIndex > 0"
      :can-redo="historyIndex < history.length - 1"
      @clear="onClear"
      @preview="onPreview"
      @import="onImport"
      @templates="showTemplates = true"
      @undo="undo"
      @redo="redo"
      @generate-code="onGenerateCode"
      @toggle-tree="showTree = !showTree"
      @shortcuts="showShortcuts = true"
      @export-html="exportHtml"
      @page-settings="showPageSettings = true"
      @import-url="showUrlImport = true"
      @ai="showAI = true"
      @state="showStatePanel = true"
      @pages="showPageManager = true"
      @custom="showCustomPanel = true"
    />
    <div class="vcl-designer__body">
      <MaterialPanel @add-node="onAddNode" />
      <!-- 节点树面板 -->
      <div v-if="showTree" class="vcl-tree-panel">
        <div class="vcl-tree-panel__title">{{ t('designer.nodeTree') }}</div>
        <div v-if="!schema" class="vcl-tree-panel__empty">{{ t('designer.noNodes') }}</div>
        <TreeNodeFlat v-else :node="schema" :selected-id="selectedId" @select="onSelect" />
      </div>
      <Canvas
        :schema="schema"
        :selected-id="selectedId"
        @select="onSelect"
        @delete="onDelete"
        @move="onMove"
        @add-from-material="onAddFromMaterial"
        @copy="onCopyNode"
        @duplicate="onDuplicateNode"
        @paste="onPasteNode"
      />
      <PropertyPanel
        :node="selectedNode"
        @update-props="onUpdateProps"
        @update-events="onUpdateEvents"
        @update-bindings="onUpdateBindings"
      />
    </div>

    <!-- 预览弹窗 -->
    <div
      v-if="showPreview"
      class="vcl-preview-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vcl-preview-title"
      data-vcl-modal
    >
      <div class="vcl-preview-header">
        <span id="vcl-preview-title" class="vcl-preview-title">{{ t('designer.previewTitle') }}</span>
        <div class="vcl-preview__devices">
          <button
            class="vcl-preview__device-btn"
            :class="{ 'vcl-preview__device-btn--active': previewDevice === 'desktop' }"
            @click="previewDevice = 'desktop'"
          >🖥️ {{ t('designer.deviceDesktop') }}</button>
          <button
            class="vcl-preview__device-btn"
            :class="{ 'vcl-preview__device-btn--active': previewDevice === 'tablet' }"
            @click="previewDevice = 'tablet'"
          >📱 {{ t('designer.deviceTablet') }}</button>
          <button
            class="vcl-preview__device-btn"
            :class="{ 'vcl-preview__device-btn--active': previewDevice === 'mobile' }"
            @click="previewDevice = 'mobile'"
          >📲 {{ t('designer.deviceMobile') }}</button>
        </div>
        <button class="vcl-preview-close" @click="showPreview = false">{{ t('designer.previewClose') }}</button>
      </div>
      <div class="vcl-preview-body">
        <div
          class="vcl-preview-frame"
          :class="{
            'vcl-preview-frame--desktop': previewDevice === 'desktop',
            'vcl-preview-frame--tablet': previewDevice === 'tablet',
            'vcl-preview-frame--mobile': previewDevice === 'mobile',
          }"
        >
          <DynamicRenderer :schema="schema!" />
        </div>
        <div class="vcl-preview-device-label">
          {{ deviceLabels[previewDevice] }}
        </div>
      </div>
    </div>

    <!-- 代码生成弹窗 -->
    <div
      v-if="showCode"
      class="vcl-code-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vcl-code-title"
      data-vcl-modal
      @click.self="showCode = false"
    >
      <div class="vcl-code-modal__content">
        <div class="vcl-code-modal__header">
          <h3 id="vcl-code-title">{{ t('designer.codeTitle') }}</h3>
          <button class="vcl-code-modal__close" :aria-label="t('common.close')" @click="showCode = false">×</button>
        </div>
        <div class="vcl-code-modal__body">
          <pre class="vcl-code-modal__code">{{ generatedCode }}</pre>
        </div>
        <div class="vcl-code-modal__footer">
          <button class="vcl-code-btn vcl-code-btn--primary" @click="copyCode">📋 {{ t('designer.copyCode') }}</button>
          <button class="vcl-code-btn vcl-code-btn--default" @click="showCode = false">{{ t('common.close') }}</button>
        </div>
      </div>
    </div>

    <!-- 模板选择弹窗 -->
    <div
      v-if="showTemplates"
      class="vcl-template-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vcl-template-title"
      data-vcl-modal
      @click.self="showTemplates = false"
    >
      <div class="vcl-template-modal__content">
        <div class="vcl-template-modal__header">
          <h3 id="vcl-template-title">{{ t('designer.templateTitle') }}</h3>
          <button class="vcl-template-modal__close" :aria-label="t('common.close')" @click="showTemplates = false">×</button>
        </div>
        <div class="vcl-template-modal__body">
          <div
            v-for="tpl in templates"
            :key="tpl.id"
            class="vcl-template-card"
            @click="loadTemplate(tpl.id)"
          >
            <div class="vcl-template-card__icon">{{ tpl.icon }}</div>
            <div class="vcl-template-card__name">{{ t('templates.' + tpl.id + '.name', tpl.name) }}</div>
            <div class="vcl-template-card__desc">{{ t('templates.' + tpl.id + '.desc', tpl.description) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 快捷键面板 -->
    <ShortcutsPanel v-if="showShortcuts" @close="showShortcuts = false" />

    <!-- AI 面板 -->
    <AIPanel
      v-if="showAI"
      :selected-node="selectedNode"
      @apply="onApplyAI"
      @close="showAI = false"
    />

    <!-- 页面状态面板 -->
    <StatePanel
      v-if="showStatePanel"
      :state="pageState"
      @apply="applyPageState"
      @close="showStatePanel = false"
    />

    <!-- 页面管理面板 -->
    <PageManager
      v-if="showPageManager"
      :pages="pages"
      :active-id="activePageId"
      @switch="setActivePage"
      @add="addPage"
      @rename="renamePage"
      @remove="removePage"
      @close="showPageManager = false"
    />

    <!-- 自定义组件面板 -->
    <CustomPanel v-if="showCustomPanel" @close="showCustomPanel = false" />

    <!-- 页面设置 -->
    <PageSettings
      v-if="showPageSettings"
      v-model="pageSettings"
      :theme="currentTheme"
      @update:theme="onThemeChange"
      @close="showPageSettings = false"
    />

    <!-- URL 导入弹窗 -->
    <div
      v-if="showUrlImport"
      class="vcl-url-import-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vcl-url-import-title"
      data-vcl-modal
      @click.self="showUrlImport = false; importUrl = ''"
    >
      <div class="vcl-url-import-content">
        <div class="vcl-url-import-header">
          <h3 id="vcl-url-import-title">{{ t('designer.urlImportTitle') }}</h3>
          <button class="vcl-url-import-close" :aria-label="t('common.close')" @click="showUrlImport = false; importUrl = ''">×</button>
        </div>
        <div class="vcl-url-import-body">
          <div class="vcl-url-import-input-row">
            <input
              v-model="importUrl"
              type="text"
              class="vcl-url-import-input"
              :placeholder="t('designer.urlImportPh')"
              @keydown.enter="importFromUrl"
            />
            <button class="vcl-url-import-btn" @click="importFromUrl">{{ t('designer.urlLoadBtn') }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.vcl-designer {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--vcl-fill-light);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
.vcl-designer__body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 节点树 */
.vcl-tree-panel {
  width: 200px;
  background: var(--vcl-bg-base);
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  flex-shrink: 0;
}
.vcl-tree-panel__title {
  padding: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--vcl-text-primary);
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-tree-panel__empty {
  padding: 20px;
  text-align: center;
  color: var(--vcl-text-placeholder);
  font-size: 13px;
}

/* 代码弹窗 */
.vcl-code-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.vcl-code-modal__content {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  width: 800px;
  max-width: 92vw;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.vcl-code-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-code-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-code-modal__close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-code-modal__body {
  padding: 0;
  overflow-y: auto;
  flex: 1;
}
.vcl-code-modal__code {
  background: #1e1e1e;
  color: #d4d4d4;
  padding: 20px;
  font-size: 13px;
  line-height: 1.6;
  font-family: 'Courier New', monospace;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
}
.vcl-code-modal__footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--vcl-border-light);
  justify-content: flex-end;
}
.vcl-code-btn {
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}
.vcl-code-btn--primary {
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border: none;
}
.vcl-code-btn--default {
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  border: 1px solid var(--vcl-border-base);
}

/* 模板弹窗 */
.vcl-template-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.vcl-template-modal__content {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  width: 600px;
  max-width: 92vw;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.vcl-template-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-template-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-template-modal__close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-template-modal__body {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 20px;
  overflow-y: auto;
}
.vcl-template-card {
  padding: 24px;
  border: 1px solid var(--vcl-border-light);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  text-align: center;
}
.vcl-template-card:hover {
  border-color: var(--vcl-color-primary);
  box-shadow: 0 2px 12px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}
.vcl-template-card__icon {
  font-size: 32px;
  margin-bottom: 8px;
}
.vcl-template-card__name {
  font-size: 15px;
  font-weight: 600;
  color: var(--vcl-text-primary);
  margin-bottom: 4px;
}
.vcl-template-card__desc {
  font-size: 13px;
  color: var(--vcl-text-secondary);
}

/* 预览 */
.vcl-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--vcl-bg-base);
  z-index: 2000;
  display: flex;
  flex-direction: column;
}
.vcl-preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: #1a1a2e;
  color: var(--vcl-color-on-accent);
  flex-shrink: 0;
}
.vcl-preview-title {
  font-size: 15px;
  font-weight: 600;
}
.vcl-preview__devices {
  display: flex;
  gap: 4px;
}
.vcl-preview__device-btn {
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 18px;
  transition: all 0.15s;
}
.vcl-preview__device-btn--active {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}
.vcl-preview__device-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}
.vcl-preview-close {
  padding: 6px 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  background: transparent;
  color: var(--vcl-color-on-accent);
  font-size: 13px;
  cursor: pointer;
}
.vcl-preview-close:hover {
  background: rgba(255, 255, 255, 0.1);
}
.vcl-preview-body {
  flex: 1;
  overflow: auto;
  padding: 40px 20px 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #f0f0f3;
}
.vcl-preview-frame {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: auto;
  max-height: calc(100vh - 180px);
}
.vcl-preview-frame--desktop {
  width: 100%;
  max-width: 1200px;
  padding: 32px;
}
.vcl-preview-frame--tablet {
  width: 768px;
  padding: 24px;
}
.vcl-preview-frame--mobile {
  width: 375px;
  padding: 16px;
}
.vcl-preview-device-label {
  margin-top: 12px;
  font-size: 12px;
  color: var(--vcl-text-secondary);
}

/* URL 导入 */
.vcl-url-import-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.vcl-url-import-content {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  width: 500px;
  max-width: 92vw;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.vcl-url-import-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-url-import-header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-url-import-close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-url-import-body {
  padding: 20px;
}
.vcl-url-import-input-row {
  display: flex;
  gap: 8px;
}
.vcl-url-import-input {
  flex: 1;
  height: 36px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 12px;
  font-size: 14px;
}
.vcl-url-import-input:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-url-import-btn {
  padding: 0 20px;
  height: 36px;
  border: none;
  border-radius: 4px;
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  cursor: pointer;
  font-size: 14px;
}
.vcl-url-import-btn:hover {
  background: var(--vcl-color-primary);
}

@media (max-width: 1100px) {
  .vcl-tree-panel {
    width: 160px;
  }
}
</style>
