export const routes = [
  { path: '', label: '首页' },
  { path: 'works', label: '视频作品' },
  { path: 'cases', label: '品牌设计' },
  { path: 'about', label: '关于我' },
  { path: 'contact', label: '联系我' },
] as const

export type Page = (typeof routes)[number]['path']

const segments = window.location.pathname.split('/').filter(Boolean)
if (segments.at(-1) === 'index.html') segments.pop()
export const initialPage = routes.find(route => route.path === segments.at(-1))?.path ?? ''
if (initialPage) segments.pop()
export function href(path: Page) {
  const target = [...segments, path].filter(Boolean).join('/')
  return target ? '/' + target + '/' : '/'
}
export function media(path: string) {
  return path.startsWith('/media/') ? new URL(path.slice(1), window.location.origin + href('')).pathname : path
}



