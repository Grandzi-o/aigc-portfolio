import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { load } from 'cheerio'
import postcss from 'postcss'
import tailwind from 'tailwindcss'
import { readFileSync } from 'node:fs'
import { projectPath, renderPortfolio } from './projects.mjs'

const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8'))
const profile = read('profile')
const contact = read('contact')
const projects = read('projects').filter(project => !project.placeholder)
const labels = { home: '首页', about: '关于我', video: '作品集', design: '视觉资产', creative: '创意项目', resume: '个人简历', contact: '联系我' }
const routes = Object.fromEntries(Object.keys(labels).map(key => [key, key === 'home' ? '/' : '/' + key + '/']))
const templates = {}
for (const key of ['home', 'detail']) {
  templates[key] = await readFile(new URL('../src/templates/' + key + '.html', import.meta.url), 'utf8')
}

const cinemaHome = await readFile(new URL('../src/templates/harborlux.html', import.meta.url), 'utf8')
const themeSource = load(templates.home)('#tailwind-config').text()
const theme = JSON.parse(themeSource.replace(/^tailwind.config = /, '').replace(/;$/, '').replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":'))
const pages = new Map()
const detailRoute = /^\/(design|video)\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/
const basePath = (process.env.SITE_BASE_PATH ?? '').replace(/\/$/, '')
if (basePath && !/^\/(?:[\w.-]+\/)*[\w.-]+$/.test(basePath)) {
  throw new Error('Invalid SITE_BASE_PATH')
}

function render(key, project) {
  const active = project ? (project.type === 'video' ? 'video' : 'creative') : key === 'resume' ? 'about' : key
  const source = (templates[key] ?? templates.detail).replace(/刘帅|SHUAI LIU|SHUAI AIGC LAB|SHUAI AIGC|SHUAI/g, token => {
    if (token === 'SHUAI LIU') return '%%NAME_EN%%'
    if (token === '刘帅') return '%%NAME%%'
    return '%%BRAND%%'
  })
  const $ = load(source)
  $('script, meta[name="shell-type"], [onclick]').each((_, element) => {
    if (element.name === 'script' || element.name === 'meta') $(element).remove()
  })
  $('style').filter((_, node) => $(node).text().includes('overscroll-behavior:none')).remove()
  $('title').text((project?.title ?? labels[key]) + ' · ' + profile.name + ' AIGC 创意作品集')
  $('body').attr('data-page', key)
  $('head').append('<meta name="description" content="AIGC 创意作品集，展示视觉设计、动态影像与项目案例。"><link rel="stylesheet" href="/site.css"><script type="module" src="/site.js"></script>')
  $('header').replaceWith(load(templates.home)('header').toString())
  const nav = $('header nav').empty()
  for (const [page, label] of Object.entries(labels)) {
    if (page === 'resume') continue
    nav.append($('<a class="nav-link"></a>').attr('data-path', page).text(label))
  }
  $('header nav').attr('aria-label', '主导航')
  $('header nav, header nav a').addClass('nav-desktop')
  $('header nav a').removeAttr('aria-current').removeClass('bg-surface-container font-bold')
  $('header nav a[data-path="' + active + '"]').attr('aria-current', 'page').addClass('bg-surface-container font-bold')
  const mobile = $('<details class="nav-mobile"><summary aria-label="打开导航">☰</summary><nav aria-label="移动端主导航"></nav></details>')
  $('header nav a').each((_, link) => mobile.find('nav').append($(link).clone().removeClass('nav-desktop')))
  $('header nav.nav-desktop [data-path=contact]').remove()
  $('header > div').append(mobile).addClass('site-header')
  $('header .font-title-md').first().text(profile.name)
  $('header .tracking-wider.uppercase').first().text(profile.brandEnglish)
  $('header > div > div').last().addClass('header-actions')
  $('header .site-header > div:first-child > span').remove()
  $('header .header-actions > div:first-child').remove()
  $('.header-actions').empty().append($('<a class="contact-action" data-path="contact">联系我</a>').attr('aria-current', active === 'contact' ? 'page' : null))
  $('footer').empty().append($('<div class="site-footer"></div>').text(profile.name + ' · AIGC 创意制作师'))
  $('[data-path]').each((_, link) => $(link).attr('href', routes[$(link).attr('data-path')] ?? '/'))
  $('img[data-alt]').each((_, img) => $(img).attr('alt', $(img).attr('data-alt')).removeAttr('data-alt'))

  if (key === 'home') {
    $('main').replaceWith(cinemaHome)
    $('.cinema-role').text(profile.name + ' · ' + profile.role)
    if (profile.introPoster) {
      $('.cinema-scene img').remove()
      $('.cinema-scene').prepend($('<img alt="" fetchpriority="high">').attr('src', profile.introPoster))
      $('.cinema-rain').remove()
    }
    if (profile.introVideo) {
      $('main').prepend('<div class="intro-stage" hidden><video muted playsinline preload="none" aria-label="首页片头"></video><button type="button" data-skip-intro>跳过片头</button></div>')
      $('.intro-stage video').attr('data-src', profile.introVideo)
      if (profile.introPoster) $('.intro-stage video').attr('poster', profile.introPoster)
      $('.poster-actions').append('<button type="button" class="intro-replay" data-replay-intro>重新观看片头</button>')
    }
  }
  if (key !== 'home') renderPortfolio($, key, project?.title ?? labels[key], projects, profile, contact, project)

  $('body').find('*').contents().each((_, node) => {
    if (node.type === 'text') node.data = node.data.replaceAll('%%NAME%%', profile.name).replaceAll('%%NAME_EN%%', profile.nameEnglish).replaceAll('%%BRAND%%', profile.brandEnglish)
  })
  $('[onclick]').removeAttr('onclick')
  $('a[href="#"]').removeAttr('href')
  if (basePath) {
    for (const attr of ['href', 'src', 'poster', 'data-video', 'data-poster', 'data-image', 'data-src']) {
      $('[' + attr + ']').each((_, node) => {
        const value = $(node).attr(attr)
        if (/^\/(?!\/)/.test(value)) $(node).attr(attr, basePath + value)
      })
    }
    $('[style]').each((_, node) => {
      const style = $(node).attr('style')
      $(node).attr('style', style.replace(/(url\(\s*['"]?)(\/(?!\/))/g, '$1' + basePath + '$2'))
    })
  }
  return $.html()
}

for (const key of Object.keys(labels)) pages.set(routes[key], render(key))
for (const project of projects) {
  const route = projectPath(project)
  if (!detailRoute.test(route) || pages.has(route)) throw new Error('Invalid or duplicate project route ' + route)
  pages.set(route, render('detail', project))
}

await mkdir('dist', { recursive: true })
await cp('public', 'dist', { recursive: true })
const css = await postcss([tailwind({ ...theme, content: [...pages.values()].map(raw => ({ raw, extension: 'html' })) })])
  .process(await readFile('src/site.css', 'utf8'), { from: 'src/site.css', to: 'dist/site.css' })
await writeFile('dist/site.css', css.css)
await cp('src/site.js', 'dist/site.js')
for (const [route, html] of pages) {
  const dir = 'dist' + route
  await mkdir(dir, { recursive: true })
  await writeFile(dir + 'index.html', html)
}
const manifest = 'dist/.project-routes.json'
let previousRoutes = []
try {
  previousRoutes = JSON.parse(await readFile(manifest, 'utf8'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
for (const route of previousRoutes) {
  if (detailRoute.test(route) && !pages.has(route)) await rm('dist' + route + 'index.html', { force: true })
}
await writeFile(manifest, JSON.stringify([...pages.keys()].filter(route => detailRoute.test(route))))
console.log('Built ' + pages.size + ' pages in dist/')
