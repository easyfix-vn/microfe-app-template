# CLAUDE.md — TEMPLATE_APP_ID

本文件为 AI 编码助手（Claude / Codex 等）提供项目上下文。

<!-- TEMPLATE_ONLY_BEGIN -->
> **这是微前端子应用的模板工程**。新建子应用时从本工程复制，需要将所有 `TEMPLATE_APP_ID` 占位替换为实际的应用 ID（如 `app-demo`）。涉及替换的文件包括：`package.json`（name）、`src/config/app.json`（app_id、display_name 等）、`vite.config.ts`（qiankun 插件参数）、`index.html`（title）。
<!-- TEMPLATE_ONLY_END -->

## 工程概述

基于 **qiankun** 微前端框架的子应用。既可作为 qiankun 子应用嵌入主应用（`microfe-main-dashboard`），也可独立运行（自带登录页与侧边栏壳）。

| 技术栈 | 版本 |
|--------|------|
| React | 18 |
| TypeScript | ~6.0 (strict) |
| Vite | 8 |
| Tailwind CSS | 4（`@tailwindcss/vite` 插件） |
| 路由 | react-router-dom 7（HashRouter） |
| 状态管理 | React Context |
| i18n | i18next + react-i18next |
| HTTP | axios |
| 组件库 | `@easyfix/console-ui`（npm 包） |
| 微前端 | `@tiny-codes/vite-plugin-qiankun` |

## 目录结构

```
src/
├── api/            # API 接口函数（按模块拆分）
├── components/     # 公共组件（ErrorBoundary、LocaleSwitch 等）
├── config/         # 应用配置
│   ├── app.json          # 应用 ID、展示名、图标、语言列表
│   ├── app.ts            # 配置导出
│   └── route-manifest.cjs # 路由与菜单的源定义（驱动代码生成）
├── contexts/       # React Context（GlobalState）
├── frames/         # ⚠️ 自动生成，勿手动编辑
│   ├── route-manifest.ts  # 路由清单（从 route-manifest.cjs 生成）
│   ├── route-components.ts # lazy 组件映射
│   └── menus.ts           # 侧边栏菜单数据
├── hooks/          # 自定义 hooks
├── i18n/           # 国际化
│   ├── index.ts           # i18next 初始化
│   └── locales/           # zh-CN.ts / en-US.ts / vi.ts
├── layouts/        # 布局组件
│   ├── TabLayout.tsx      # qiankun 子应用布局（简单 padding 包裹）
│   └── StandaloneLayout.tsx # 独立运行布局（侧边栏 + 顶栏）
├── lib/            # 工具库
│   ├── request.ts         # axios 实例与拦截器
│   ├── auth.ts            # token 存取
│   ├── theme.ts           # 主题应用（dark mode、primaryColor）
│   ├── permissions.ts     # 权限检查
│   └── utils.ts           # cn() 等工具函数
├── pages/          # 页面组件
│   ├── auth/LoginPage.tsx
│   ├── dashboard/DashboardPage.tsx
│   ├── changelog/ChangelogPage.tsx
│   └── error/ForbiddenPage.tsx
├── router/         # 路由配置
│   ├── routes.tsx         # protectedRoutes 定义
│   └── guards/            # AuthGuard、PermissionGuard
├── types.ts        # 全局类型定义
├── main.tsx        # 入口（qiankun 生命周期 + 独立挂载）
├── App.tsx         # 根组件（区分 qiankun / standalone 模式）
└── index.css       # Tailwind 入口 + 主题变量
```

<!-- TEMPLATE_ONLY_BEGIN -->
## 模板占位符

从本模板创建新应用时，需全局替换以下占位：

| 占位符 | 替换为 | 涉及文件 |
|--------|--------|----------|
| `TEMPLATE_APP_ID` | 实际应用 ID（如 `app-xxx`） | `package.json`、`src/config/app.json`、`vite.config.ts`、`index.html` |

还需更新 `src/config/app.json` 中的 `display_name`、`display_name_i18n`、`copyright_*` 等字段。
<!-- TEMPLATE_ONLY_END -->

## pnpm 脚本

| 脚本 | 说明 |
|------|------|
| `pnpm generate` | 从 `route-manifest.cjs` 生成 `src/frames/` 和 `public/app-config.json` |
| `pnpm dev` | generate + vite dev server（默认端口见 `.env`） |
| `pnpm dev:beta` | generate + vite --mode beta |
| `pnpm build` | generate + tsc + vite build |
| `pnpm build:beta` | generate + 自定义打包（beta 模式） |
| `pnpm build:live` | generate + 自定义打包（production 模式） |
| `pnpm lint` | ESLint 检查 |
| `pnpm test` | Vitest 运行测试 |

## 创建页面与路由流程

1. **新建页面组件**：在 `src/pages/<module>/XxxPage.tsx` 创建，使用 `EasyPageContainer` 作为页面主体容器：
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

2. **注册路由**：在 `src/config/route-manifest.cjs` 的 `manifest.routes` 数组中添加条目：
   ```js
   {
     key: 'xxx',
     path: 'xxx',
     labelKey: 'menus.xxx',
     titleKey: 'pages.xxx.title',
     icon: 'IconName',  // lucide-react 图标名
     component: { module: '@/pages/xxx/XxxPage', export: 'XxxPage' },
     showInMenu: true,
     breadcrumbKeys: ['breadcrumbs.home', 'pages.xxx.title'],
   }
   ```

3. **生成代码**：运行 `pnpm generate`，自动更新 `src/frames/` 下的路由、组件映射和菜单文件。

4. **添加 i18n 翻译**：在 `src/i18n/locales/` 下的三个语言文件中添加对应 key。

## i18n 规范

- **支持语言**：`zh-CN`（默认 fallback）、`en-US`、`vi`
- **Namespace**：`common`（单一命名空间）
- **Key 命名约定**：
  - 页面标题：`pages.<module>.title`
  - 页面描述：`pages.<module>.description`
  - 菜单项：`menus.<module>`
  - 面包屑：`breadcrumbs.<name>`
  - 错误信息：`errors.<type>`
  - 公共控件：`controls.<name>`
- **三个 locale 文件必须同步更新**，缺少翻译会 fallback 到 zh-CN

## API 接口规范

### 请求实例（`src/lib/request.ts`）

- 基于 `axios.create`，`baseURL` 取自 `VITE_API_BASE_URL`（默认 `/api`）
- 请求拦截器自动注入 `Authorization: Bearer <token>` 和 `Accept-Language`
- 响应拦截器期望后端返回统一结构：
  ```json
  { "code": 0, "message": "ok", "data": {}, "request_id": "..." }
  ```
- `code === 0` 表示成功，非 0 抛出 `ApiError`
- 401 响应自动清除 token 并跳转登录页

### 编写 API 函数

在 `src/api/` 下按模块创建文件，使用 `request` 实例：

```ts
import { request } from '@/lib/request'

export async function getList(): Promise<ListData> {
  const res = await request.get<ListData>('/v1/module/list')
  return res.data
}
```

## 异常处理

- **全局**：`ErrorBoundary` 组件捕获 React 渲染异常
- **API 层**：`ApiError` 类包含 `code`、`reason`、`metadata`、`requestId`，可在业务层按需处理
- **网络异常**：拦截器统一包装为 i18n 错误提示

## 主题与组件库

### `@easyfix/console-ui`

- 通过 npm 安装：`pnpm add @easyfix/console-ui`
- `main.tsx` 中引入 `@easyfix/console-ui/styles.css`
- `index.css` 中引入 `@easyfix/console-ui/tailwind`（Tailwind v4 @source 扫描）
- 支持 `light` / `dark` 模式，通过 `document.documentElement` 的 `dark` class 切换
- 主题色通过 CSS 变量 `--primary` 动态设置

### 常用组件

`Button`、`EasyPageContainer`、`EasyDialog`、`EasyDrawer`、`EasySearchTable`、`EasyTabContainer`、`EasyPasswordInput`、`EasyLocaleSwitch`、`ToastProvider` 等。

## 环境变量

| 变量 | 说明 |
|------|------|
| `VITE_DEV_PORT` | 开发端口 |
| `VITE_API_BASE_URL` | API 基础路径 |
| `VITE_BASE_URL` | 微应用静态资源基础 URL |
| `VITE_CAP_API_ENDPOINT` | CAP 验证端点（可选） |

## 维护要求

- **不要手动编辑** `src/frames/` 下的文件，它们由 `pnpm generate` 自动生成
- **不要手动编辑** `public/app-config.json`，同样为自动生成
- 路由和菜单变更统一在 `src/config/route-manifest.cjs` 中操作
- 所有页面组件使用 `EasyPageContainer` 包裹主体内容
<!-- TEMPLATE_ONLY_BEGIN -->
- 模板中的 `TEMPLATE_APP_ID` 占位符在创建新应用时替换，**不要在模板工程中修改为具体值**
<!-- TEMPLATE_ONLY_END -->
