const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const archiver = require('archiver')

const mode = process.argv[2] || 'production'
const envName = mode === 'production' ? 'live' : mode
const pkg = require('../package.json')
const appConfig = require('../src/config/app.json')

const now = new Date()
const pad = (n) => String(n).padStart(2, '0')
const buildTimestamp = [
  now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate()),
  '_',
  pad(now.getHours()), pad(now.getMinutes()), pad(now.getSeconds()),
].join('')

const versionId = `${pkg.version}-${buildTimestamp}`
const buildTime = now.toISOString()

execSync(`npx tsc -b && npx vite build --mode ${mode}`, {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..'),
  env: {
    ...process.env,
    VITE_APP_VERSION_ID: versionId,
    VITE_BUILD_TIME: buildTime,
  },
})

function getGitCommitHash() {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim()
  } catch {
    return 'unknown'
  }
}

const manifest = {
  app_id: appConfig.app_id,
  display_name: appConfig.display_name,
  display_name_i18n: appConfig.display_name_i18n,
  icon: appConfig.icon,
  supportedLocales: appConfig.supportedLocales,
  activeRule: `#/${appConfig.app_id}`,
  defaultPath: `#/${appConfig.app_id}/dashboard`,
  version: pkg.version,
  versionId,
  buildTime,
  buildTimestamp,
  mode: envName,
  commitHash: getGitCommitHash(),
}

const distDir = path.join(__dirname, '../dist')
fs.writeFileSync(
  path.join(distDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2),
)

const distZipDir = path.join(__dirname, '../dist-zip')
if (!fs.existsSync(distZipDir)) {
  fs.mkdirSync(distZipDir, { recursive: true })
}

const zipName = `${pkg.name}-${envName}-${pkg.version}_${buildTimestamp}.zip`
const zipPath = path.join(distZipDir, zipName)

function createZip(sourceDir, outPath) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outPath)
    const archive = archiver('zip', { zlib: { level: 9 } })
    output.on('close', resolve)
    archive.on('error', reject)
    archive.pipe(output)
    archive.directory(sourceDir, false)
    archive.finalize()
  })
}

createZip(distDir, zipPath).then(() => {
  console.log(`\n✅ Build completed: ${versionId}`)
  console.log(`📦 ZIP: dist-zip/${zipName}`)
})
