// @ts-check
const appConfig = require('./app.json')

const manifest = {
  prefix: appConfig.app_id,
  routes: [
    {
      key: 'dashboard',
      path: 'dashboard',
      labelKey: 'menus.dashboard',
      titleKey: 'pages.dashboard.title',
      icon: 'Gauge',
      component: { module: '@/pages/dashboard/DashboardPage', export: 'DashboardPage' },
      showInMenu: true,
      breadcrumbKeys: ['breadcrumbs.home', 'pages.dashboard.title'],
    },
  ],
}

function getIconImports() {
  const icons = new Set()
  function walk(items) {
    items.forEach((item) => {
      if (item.showInMenu === false) return
      if (item.icon) icons.add(item.icon)
      if (item.children) walk(item.children)
    })
  }
  walk(manifest.routes)
  return Array.from(icons).sort()
}

module.exports = { manifest, getIconImports }
