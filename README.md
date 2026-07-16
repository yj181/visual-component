# VCL — Visual Component Library

> 基于 Vue 3 的低代码可视化页面设计器

## 简介

VCL（Visual Component Library）是一个可视化低代码页面设计工具。用户通过拖拽组件到画布、配置属性，即可快速构建页面，并导出为 JSON Schema、Vue 单文件组件（SFC）代码或独立的 HTML 文件。

## 在线预览 / 本地启动

```bash
pnpm install
pnpm dev
```

启动后访问 `http://localhost:5173` 即可使用设计器。

## AI 自然语言生成 / 修改页面

设计器内置 AI 能力：用自然语言描述需求，由 GLM 生成组件树并接入画布。

### 架构

```
浏览器 AIPanel → 独立 Node 服务(/api/ai/generate) → 智谱 GLM → 返回 JSON
                                                  ↑
                                          组件目录(componentSpec)随请求带给服务端拼 prompt
浏览器侧 repair.ts 校验修复 → 预览 → 应用(享撤销重做)
```

- **独立 Node 服务**持有 GLM API Key，不暴露给前端。
- **componentSpec**（组件目录 / 合法取值表）是设计器与 AI 共享的"组件 API 契约"，单一数据源位于 `@vcl/components` 的 `spec.ts`。
- **repair.ts** 对 GLM 返回做结构修复（补 id、未知类型降级、非容器清 children、合并默认 props）。

### 启用步骤

1. 复制配置并填入 GLM API Key（在 [智谱开放平台](https://open.bigmodel.cn) 控制台获取）：

   ```bash
   cp server/.env.example server/.env
   # 编辑 server/.env，填写 VCL_GLM_API_KEY
   ```

2. 安装依赖（首次）：

   ```bash
   pnpm install
   ```

3. **开两个终端**分别启动前端与 AI 服务：

   ```bash
   pnpm dev     # 终端 1：playground 设计器  http://localhost:5173
   pnpm ai      # 终端 2：AI 服务            http://localhost:8787
   ```

4. 在设计器顶部点 **✨ AI 生成**：
   - **生成页面**：描述需求（如"用户管理页：顶部搜索+新增按钮，下方用户表格"），生成后预览 → 应用到画布。
   - **改写选中**：先在画布选中一个组件，再描述修改要求（如"把这个表格列改成 姓名、邮箱、状态"），AI 基于该子树改写并替换。

### 配置项（server/.env）

| 变量 | 说明 | 默认 |
|---|---|---|
| `VCL_GLM_API_KEY` | 智谱 API Key（必填） | — |
| `VCL_GLM_MODEL` | 模型名（控制台"模型名称"为准） | `glm-5.2` |
| `VCL_GLM_ENDPOINT` | 接口地址 | `https://open.bigmodel.cn/api/paas/v4/chat/completions` |
| `VCL_GLM_USE_JWT` | 设为 `1` 时用 id.secret 生成 JWT 鉴权 | 留空（Bearer 直连） |
| `VCL_AI_PORT` | AI 服务端口 | `8787` |
| `VCL_CORS_ORIGIN` | 允许的前端来源 | `http://localhost:5173` |

> 鉴权默认用 `Bearer {APIKey}`（v4 对多数控制台密钥直接生效）。若返回 401，把 `VCL_GLM_USE_JWT` 设为 `1` 切到 JWT 模式。模型名若调用报"模型不存在"，以控制台实际名称为准修改 `VCL_GLM_MODEL`。

## 功能特性

### 设计器

- **拖拽搭建** — 从左侧物料面板拖入组件到画布
- **属性编辑** — 右侧属性面板自动生成表单，支持文本、数字、布尔、下拉、颜色、JSON 等类型
- **画布缩放** — 支持 50% ~ 200% 缩放
- **撤销/重做** — 最多 50 步历史，支持 `Ctrl+Z` / `Ctrl+Y`
- **右键菜单** — 复制、复制并粘贴、删除节点
- **节点树** — 侧边栏可折叠的层级树视图
- **物料搜索** — 物料面板支持关键词过滤
- **页面设置** — 页面标题、宽度、背景色、内边距
- **多设备预览** — 桌面 / 平板 / 手机三种尺寸预览
- **自动保存** — 数据持久化到 localStorage
- **导入/导出** — JSON Schema 导入导出、从 URL 加载

### 导出

| 格式 | 说明 |
|---|---|
| **JSON Schema** | 设计器的核心数据结构，可跨端渲染 |
| **Vue SFC** | 生成可直接使用的 Vue 单文件组件代码 |
| **HTML** | 生成独立可运行的 HTML 文件 |

### 内置模板

登录页、用户列表、详情页、仪表盘、电商首页、博客首页、个人中心，共 7 套预置模板。

## 组件库

内置 **24** 个组件，覆盖基础展示、表单和布局三大类：

| 分类 | 组件 |
|---|---|
| **基础** | 按钮、文本、图片、图片画廊、表格、头像、链接、标签、分割线、提示、卡片、标签页、弹窗、步骤条、进度条、评分、面包屑 |
| **表单** | 输入框、选择器、表单容器 |
| **布局** | 容器、行、列 |

## 架构

项目采用 pnpm monorepo 结构，分为四个部分：

```
packages/
  renderer/       # @vcl/renderer  — 核心渲染引擎，将 JSON Schema 递归渲染为 Vue 组件
  components/     # @vcl/components — 24 个预置 UI 组件 + 组件规格(spec.ts，AI 共享契约)
  designer/       # @vcl/designer  — 可视化设计器（画布、物料面板、属性面板、工具栏、AI 面板）

server/           # @vcl/ai-server  — 独立 Node 服务，封装 GLM 调用（key 不暴露前端）
playground/       # 开发服务器，挂载设计器用于本地调试
```

核心数据流：

```
JSON Schema (SchemaNode 树)
  → DynamicRenderer 递归渲染
    → 通过 provide/inject 注入 componentRegistry
      → <component :is="..."> 动态挂载对应 Vue 组件
```

## 技术栈

| 层面 | 技术 |
|---|---|
| 框架 | Vue 3.4+（Composition API, `<script setup>`） |
| 语言 | TypeScript 5.3+ |
| 构建 | Vite 5 |
| 包管理 | pnpm（monorepo workspace） |
| 样式 | 内联 CSS，Element Plus 色系 |

## 开发

### 命令

```bash
pnpm install    # 安装依赖
pnpm dev        # 启动开发服务器
pnpm build      # 构建所有包
```

### 目录结构

```
visual-component-lib/
├── packages/
│   ├── renderer/src/
│   │   ├── index.ts
│   │   ├── types.ts                # SchemaNode, PageSchema, ComponentMeta 类型定义
│   │   └── DynamicRenderer.vue     # 递归渲染引擎
│   ├── components/src/
│   │   ├── index.ts                # 统一导出 + 辅助函数
│   │   ├── registry.ts             # 组件注册表 + 元数据
│   │   ├── basic/                  # 基础展示组件
│   │   ├── layout/                 # 布局组件
│   │   └── form/                   # 表单组件
│   └── designer/src/
│       ├── index.ts
│       ├── Designer.vue            # 设计器主入口
│       ├── Canvas.vue              # 画布
│       ├── MaterialPanel.vue       # 物料面板
│       ├── PropertyPanel.vue       # 属性面板
│       ├── Toolbar.vue             # 工具栏
│       ├── TreeNode.vue            # 画布节点
│       ├── TreeNodeFlat.vue        # 节点树
│       ├── ContextMenuItem.vue     # 右键菜单
│       ├── ShortcutsPanel.vue      # 快捷键面板
│       ├── PageSettings.vue        # 页面设置
│       ├── templates.ts            # 预置模板
│       ├── codeGenerator.ts        # Schema → Vue SFC 代码生成
│       └── htmlGenerator.ts        # Schema → HTML 生成
└── playground/
    └── src/
        ├── main.ts
        ├── App.vue
        └── examples/               # 示例 Schema
```

## Roadmap

- [ ] 单元测试（Vitest）
- [ ] ESLint + Prettier
- [x] 组件间数据绑定（页面级 state + prop 绑定 + 事件注入 state）
- [x] 自定义组件注册（基于 h 的 render 代码，存 localStorage）
- [x] 多页面管理（切换/新增/重命名/删除，单 schema 自动迁移）
- [x] 主题系统（亮/暗/墨绿，CSS 变量驱动，持久化）
- [ ] i18n 国际化

## License

MIT
