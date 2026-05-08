import path from 'node:path'
import { createRequire } from 'node:module'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { PluginOption } from 'vite'

const require = createRequire(import.meta.url)
const qiankunModule = require('@tiny-codes/vite-plugin-qiankun') as {
  default: (appName: string) => PluginOption
}
const qiankun = qiankunModule.default

const versionUtils = require('./scripts/version-utils.cjs') as {
  buildVersionId: () => string
  buildTime: () => string
  version: string
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const devPort = env.VITE_DEV_PORT || '8102'
  const baseUrl = command === 'serve' ? '/' : (env.VITE_BASE_URL || `http://127.0.0.1:${devPort}/`)
  const versionId = versionUtils.buildVersionId()
  const buildTime = versionUtils.buildTime()

  return {
    base: baseUrl,
    plugins: [react(), tailwindcss(), qiankun('TEMPLATE_APP_ID')],
    define: {
      __APP_VERSION__: JSON.stringify(versionUtils.version),
      __APP_VERSION_ID__: JSON.stringify(versionId),
      __BUILD_TIME__: JSON.stringify(buildTime),
      __APP_INFO__: JSON.stringify({
        name: 'TEMPLATE_APP_ID',
        title: 'TEMPLATE_DISPLAY_NAME',
        packageVersion: versionUtils.version,
        version: versionId,
        lastBuildTime: buildTime,
        mode,
      }),
    },
    resolve: {
      alias: {
        '@tiny-codes/vite-plugin-qiankun': path.resolve(
          __dirname,
          'node_modules/@tiny-codes/vite-plugin-qiankun/es/client.js',
        ),
        '@': path.resolve(__dirname, './src'),
      },
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', '@base-ui/react'],
    },
    server: {
      host: '0.0.0.0',
      port: parseInt(devPort),
      strictPort: true,
      cors: true,
      proxy: {
        '/api': {
          target: 'http://localhost:9100',
          changeOrigin: true,
        },
      },
    },
  }
})
