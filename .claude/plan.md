# 第五档功能：i18n + 无障碍 + 设计器响应式

## 决策（已与用户确认）
- i18n：轻量自建（reactive locale + t() + JSON 字典），零运行时依赖。
- 语言：中文 + 英文全量。
- 响应式：桌面 + 平板可用（≥1024px），不做手机端拖拽适配。

## A. i18n 基础设施
新建 `packages/designer/src/i18n/`：
- `index.ts`：模块级 `locale: Ref<'zh'|'en'>`；`t(key, fallback?, params?)` 点分路径查找 + `{x}` 插值，未命中返回 `fallback ?? key`；`useI18n()` → `{ t, locale, setLocale }`；`setLocale` 写 localStorage `vcl-locale`；`initLocale()` 启动读取（默认 zh）。locale 是模块级 ref，模板里调用 t() 自动建立响应依赖，切换即全局刷新。
- `zh.ts` / `en.ts`：中英字典（约 280 key，含 common/toolbar/designer/material/canvas/property/ai/pageSettings/pageManager/state/custom/shortcuts/templates/component.{type}/field.{key}/enum.{key}.{value}/category/theme）。
- `packages/designer/src/index.ts` 导出 `useI18n`、`setLocale`、`initLocale`、`Locale` 类型。

## B. 接入 UI 字符串（13 个 .vue + templates.ts）
逐文件硬编码中文 → `t(key)`。脚本内 alert/错误信息也走 t()。
- `templates.ts`：name/description 改 i18n key 引用（`t('templates.login.name')`）；schema 内 text/placeholder/label 保持中文示例不动。
- spec 展示层覆盖（不改 spec.ts）：
  - MaterialPanel：`t('component.'+type, meta.label)`
  - PropertyPanel `formatLabel`：`t('field.'+key, fieldLabels[key])`；下拉选项 `t('enum.'+key+'.'+value, opt.label)`
  - categoryLabels / themeOptions：走 i18n

## C. 语言切换 UI
Toolbar 右侧加语言切换（紧凑下拉 中/EN），调 setLocale，持久化。Designer.vue 启动调 initLocale()。

## D. 无障碍
- 新建 `packages/designer/src/composables/useModalA11y.ts`：传入 open 的 ref/target + closeFn；打开时记录上次焦点→聚焦弹窗首元素；Tab/Shift+Tab 在弹窗内循环；全局 Esc 关闭（顺带修复 Toolbar 两个内联弹窗 Esc 失效，因其不在 Designer.onKeyDown 作用域）；关闭后还原焦点。
- 10 个弹窗 overlay 加 `role="dialog" aria-modal="true" :aria-labelledby="titleId"`；标题 h3 加对应 id；关闭按钮加 `aria-label`。
- ContextMenuItem：`role="menu"` / `role="menuitem"`，键盘箭头导航（可选，至少 Esc 关闭）。
- 图标按钮补 `aria-label`/`title`。

## E. 响应式（≥1024px 可用，纯 CSS media query 为主）
- Toolbar：<1280px 按钮文字 span 隐藏只留 emoji；"组件数"窄屏隐藏；右栏 `overflow-x:auto` 兜底。
- 主体三栏：<1100px 物料栏 220→160、属性栏 280→240；树面板窄屏默认收起（已有 toggle，加媒体默认值）。
- 弹窗宽度用 `min(Xpx, 92vw)` 兜底（多数已有 max-width:92vw）。
- 预览设备帧不变。

## F. 验证
- `pnpm dev` 起 playground：切中/英全量走查无遗漏、无裸 key 串。
- 各弹窗验证 Esc + focus trap + 还原焦点。
- 窗口缩到 1024px 验证 Toolbar/三栏不溢出。
- server tsc 已 clean；前端无 vue-tsc，手动回归。

## 不做
- 模板 schema 内示例文案 i18n。
- spec.ts 数据结构改动。
- 手机端拖拽适配、vue-i18n 依赖。

## 实施顺序（分三批，每批可独立验证）
1. A + B + C：i18n 基础设施 + 全量接入 + 语言切换。
2. D：无障碍 composable + 各弹窗接入。
3. E：响应式 media query。
