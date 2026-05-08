type SystemInfo = typeof __APP_INFO__

function formatBuildTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export function getSystemInfo(): SystemInfo {
  return __APP_INFO__
}

export function logSystemInfo(title = __APP_INFO__.title) {
  const info = getSystemInfo()

  console.log(
    ` %c ${title} %c ${info.version}-${formatBuildTime(info.lastBuildTime)}-${info.mode} `,
    'color: #fadfa3; background: #030307; padding:5px 0;',
    'background: #fadfa3; padding:5px 0;',
  )
}
