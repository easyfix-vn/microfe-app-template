const fs = require('fs')
const path = require('path')

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'))

function buildVersionId() {
  if (process.env.VITE_APP_VERSION_ID) return process.env.VITE_APP_VERSION_ID
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const timestamp = [
    now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate()),
    '_',
    pad(now.getHours()), pad(now.getMinutes()), pad(now.getSeconds()),
  ].join('')
  return `${pkg.version}-${timestamp}`
}

function buildTime() {
  return process.env.VITE_BUILD_TIME || new Date().toISOString()
}

module.exports = { buildVersionId, buildTime, version: pkg.version }
