# AGENTS.md — TEMPLATE_APP_ID

本文件为 Cursor Agent / AI 编码助手提供行为指导规则。

<!-- TEMPLATE_ONLY_BEGIN -->
> **这是模板工程**。`TEMPLATE_APP_ID` 等占位符必须保留，不要替换为具体值。
<!-- TEMPLATE_ONLY_END -->

## 代码风格

- 使用 **TypeScript strict** 模式，不允许 `any`（除非有明确理由）
- 使用**函数式组件**，不使用 class 组件
- 使用 `export function` 而非 `export default`（页面组件遵循 `XxxPage` 命名）
- Tailwind CSS 类名保持一致的排序习惯（布局 > 尺寸 > 间距 > 颜色 > 字体 > 其他）
- 文件命名：页面 `PascalCase`（如 `DashboardPage.tsx`），工具 `camelCase`（如 `request.ts`）

<!-- TEMPLATE_ONLY_BEGIN -->
## 模板占位符

- `TEMPLATE_APP_ID` 是新应用创建时需替换的占位符
- 在模板工程中**禁止将其替换为具体值**
- 涉及文件：`package.json`、`src/config/app.json`、`vite.config.ts`、`index.html`
<!-- TEMPLATE_ONLY_END -->

## 页面开发规则

- 所有页面组件必须使用 `EasyPageContainer`（来自 `@easyfix/console-ui`）作为主体容器
- 页面标题和操作栏应放入 `EasyPageContainer` 的 `header` prop
- 页面内容作为 `children` 传入
- 示例：
  ```tsx
  import { EasyPageContainer } from '@easyfix/console-ui'

  export function XxxPage() {
    return (
      <EasyPageContainer header={<h1>页面标题</h1>}>
        {/* 内容 */}
      </EasyPageContainer>
    )
  }
  ```

## 路由与菜单

- 路由定义在 `src/config/route-manifest.cjs`，修改后运行 `pnpm generate`
- **禁止手动编辑** `src/frames/` 目录下的任何文件（`route-manifest.ts`、`route-components.ts`、`menus.ts`）
- **禁止手动编辑** `public/app-config.json`
- 上述文件均由 `pnpm generate`（`scripts/generate-from-manifest.cjs`）自动生成

## i18n 规则

- 三个语言文件必须**同步更新**：`src/i18n/locales/zh-CN.ts`、`en-US.ts`、`vi.ts`
- 遵循 key 命名约定：
  - `pages.<module>.title` / `pages.<module>.description`
  - `menus.<module>`
  - `breadcrumbs.<name>`
  - `errors.<type>`
- 不要在组件中硬编码中文/英文字符串，统一走 `t()` 函数
- Namespace 固定为 `common`，不要新增 namespace

## API 请求

- 所有 HTTP 请求必须使用 `src/lib/request.ts` 导出的 `request` 实例
- API 函数放在 `src/api/` 目录下，按业务模块拆分文件
- 不要在组件中直接使用 `fetch` 或自行创建 axios 实例（changelog 的静态 JSON 加载除外）
- 后端返回 `{ code, message, data }` 结构，`code === 0` 表示成功

## 异常处理

- 组件层面有 `ErrorBoundary` 兜底
- API 错误统一抛出 `ApiError`（来自 `src/lib/request.ts`），业务层按需 catch
- 不要吞掉异常（空 catch），至少打印或上报

## 组件库使用

- 优先使用 `@easyfix/console-ui` 提供的组件
- 组件库通过 npm 安装（`@easyfix/console-ui`）
- 样式入口在 `main.tsx` 中引入：`import '@easyfix/console-ui/styles.css'`
- Tailwind 扫描在 `index.css` 中配置：`@import "@easyfix/console-ui/tailwind"`

## 主题

- 支持 `light` / `dark` 双模式，通过 CSS class `dark` 切换
- 主题色通过 CSS 变量 `--primary` 设置，不要硬编码颜色值
- 使用语义化 Tailwind 类名（如 `text-foreground`、`bg-background`、`text-muted-foreground`）

## 测试

- 测试文件放在 `src/__tests__/` 目录
- 使用 Vitest + @testing-library/react
- 运行：`pnpm test`
