# TEMPLATE_DISPLAY_NAME

<!-- TEMPLATE_ONLY_BEGIN -->
> 这是微前端子应用模板，通过 `create-microfe` 脚手架生成新项目。
<!-- TEMPLATE_ONLY_END -->

基于 EasyFix 微前端架构的子应用，可嵌入主应用（`microfe-main-dashboard`）运行，也可独立启动。

## 技术栈

- **React 18** + **TypeScript**
- **Vite 8** 构建
- **Tailwind CSS v4**
- **react-router-dom 7**（HashRouter）
- **i18next** 国际化（zh-CN / en-US / vi）
- **axios** HTTP 请求
- **@easyfix/console-ui** 组件库
- **qiankun** 微前端

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

独立运行访问 `http://localhost:TEMPLATE_PORT`，嵌入主应用时需在 `microfe-main-dashboard` 的 `micro-apps.json` 中注册。

## 脚本

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 启动开发服务器（自动执行 generate） |
| `pnpm dev:beta` | 以 beta 模式启动 |
| `pnpm build` | 生产构建（tsc + vite build） |
| `pnpm build:beta` | 打包 beta 环境（含 zip） |
| `pnpm build:live` | 打包 live/production 环境（含 zip） |
| `pnpm generate` | 从 route-manifest 生成路由/菜单代码 |
| `pnpm lint` | ESLint 检查 |
| `pnpm test` | 运行测试 |

## 应用配置

### 基本信息（`src/config/app.json`）

```json
{
  "app_id": "TEMPLATE_APP_ID",
  "display_name": "TEMPLATE_DISPLAY_NAME",
  "display_name_i18n": { "zh-CN": "...", "en-US": "...", "vi": "..." },
  "copyright_short": "...",
  "copyright_full": "...",
  "icon": { "light": "/icons/icon_light.svg", "dark": "/icons/icon_dark.svg" },
  "supportedLocales": ["zh-CN", "en-US", "vi"]
}
```

### 图标

替换 `public/icons/` 下的 SVG 文件：

- `icon_light.svg` — 浅色主题下显示
- `icon_dark.svg` — 深色主题下显示

### 环境变量

在 `.env`（通用）、`.env.beta`、`.env.live` 中配置，`.env.local` 可覆盖本地开发：

| 变量 | 说明 |
|------|------|
| `VITE_DEV_PORT` | 开发端口 |
| `VITE_API_BASE_URL` | API 基础路径（默认 `/api`） |
| `VITE_BASE_URL` | 微应用静态资源 URL |
| `VITE_CAP_API_ENDPOINT` | 登录验证码端点（可选） |

## 版本管理

### 修改版本号

在 `package.json` 中更新 `version` 字段：

```json
{
  "version": "1.1.0"
}
```

构建时会自动生成 `versionId`（格式 `{version}-{timestamp}`）。

### 发布版本更新（Changelog）

1. 在 `public/changelog/` 下新建版本 JSON 文件（如 `1.1.0.json`）：

```json
{
  "version": "1.1.0",
  "date": "2026-01-01",
  "changes": {
    "zh-CN": [
      { "type": "feature", "content": "新增 XXX 功能" },
      { "type": "fix", "content": "修复 YYY 问题" }
    ],
    "en-US": [
      { "type": "feature", "content": "Add XXX feature" },
      { "type": "fix", "content": "Fix YYY issue" }
    ],
    "vi": [
      { "type": "feature", "content": "Thêm tính năng XXX" },
      { "type": "fix", "content": "Sửa lỗi YYY" }
    ]
  }
}
```

2. 更新 `public/changelog/index.json`，将新版本添加到 `versions` 数组首位：

```json
{
  "latest": "1.1.0",
  "versions": ["1.1.0", "1.0.0"]
}
```

支持的变更类型：`feature`、`fix`、`improvement`、`breaking`。

## 打包部署

### Beta 环境

```bash
pnpm build:beta
```

读取 `.env.beta` 配置，产物输出到 `dist/`，同时生成 `dist-zip/{name}-beta-{version}_{timestamp}.zip`。

### Live/Production 环境

```bash
pnpm build:live
```

读取 `.env.live` 配置，产物输出到 `dist/`，同时生成 `dist-zip/{name}-live-{version}_{timestamp}.zip`。

打包产物中包含 `manifest.json`，记录 app_id、版本、构建时间、git commit 等元信息。

## 开发说明

### 组件库

使用 [`@easyfix/console-ui`](https://www.npmjs.com/package/@easyfix/console-ui) 组件库（npm 包），常用组件：

- `EasyPageContainer` — 页面容器（所有页面必须使用）
- `EasyDialog` / `EasyDrawer` — 弹窗与抽屉
- `EasySearchTable` — 搜索表格
- `Button`、`Input`、`Select` 等基础组件

```bash
pnpm add @easyfix/console-ui
```

```tsx
import { EasyPageContainer, Button } from '@easyfix/console-ui'
```

### 路由与页面开发

1. 在 `src/pages/<module>/XxxPage.tsx` 创建页面，使用 `EasyPageContainer` 包裹：

```tsx
import { EasyPageContainer } from '@easyfix/console-ui'

export function XxxPage() {
  return (
    <EasyPageContainer header={<h1>标题</h1>}>
      {/* 页面内容 */}
    </EasyPageContainer>
  )
}
```

2. 在 `src/config/route-manifest.cjs` 注册路由：

```js
{
  key: 'xxx',
  path: 'xxx',
  labelKey: 'menus.xxx',
  titleKey: 'pages.xxx.title',
  icon: 'IconName',
  component: { module: '@/pages/xxx/XxxPage', export: 'XxxPage' },
  showInMenu: true,
  breadcrumbKeys: ['breadcrumbs.home', 'pages.xxx.title'],
}
```

3. 运行 `pnpm generate` 生成路由和菜单代码。

4. 在 i18n locale 文件中添加翻译 key。

> `src/frames/` 和 `public/app-config.json` 为自动生成文件，**不要手动编辑**。

### 国际化（i18n）

支持三种语言，翻译文件位于 `src/i18n/locales/`：

- `zh-CN.ts`（默认 fallback）
- `en-US.ts`
- `vi.ts`

Key 命名约定：

| 场景 | 格式 | 示例 |
|------|------|------|
| 页面标题 | `pages.<module>.title` | `pages.dashboard.title` |
| 菜单 | `menus.<module>` | `menus.dashboard` |
| 面包屑 | `breadcrumbs.<name>` | `breadcrumbs.home` |
| 错误 | `errors.<type>` | `errors.network` |

三个文件必须同步更新，组件中使用 `useTranslation` 的 `t()` 函数获取文本。

### API 请求

使用 `src/lib/request.ts` 导出的 axios 实例，自动处理 token 注入和错误：

```ts
import { request } from '@/lib/request'

export async function getList(): Promise<ListData> {
  const res = await request.get<ListData>('/v1/module/list')
  return res.data
}
```

API 函数放在 `src/api/` 目录下按模块组织。后端统一返回 `{ code: 0, message, data }` 结构。
