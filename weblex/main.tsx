import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HomeHero, MeteorBackground } from './WeblexHero'
import { Navigation } from './Navigation'
import { AboutPage, CasesPage, ContactPage, WorksPage } from './PortfolioPages'
import { href, initialPage, routes } from './routes'
import './style.css'

const pages = { works: WorksPage, cases: CasesPage, about: AboutPage, contact: ContactPage }

function App() {
  const [page, setPage] = useState(initialPage)
  const Content = page ? pages[page] : HomeHero

  useEffect(() => {
    function syncRoute() {
      const path = location.pathname.replace(/index\.html$/, '')
      setPage(routes.find(route => href(route.path) === path)?.path ?? '')
    }
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href)
      if (url.origin !== location.origin || !routes.some(route => href(route.path) === url.pathname)) return
      event.preventDefault()
      if (location.pathname !== url.pathname) history.pushState(null, '', url)
      syncRoute()
      window.scrollTo(0, 0)
    }
    document.addEventListener('click', navigate)
    window.addEventListener('popstate', syncRoute)
    return () => {
      document.removeEventListener('click', navigate)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  useEffect(() => {
    document.title = page ? routes.find(route => route.path === page)?.label + ' | 刘帅' : '刘帅 | AIGC 个人作品集'
  }, [page])

  return <>
    <MeteorBackground />
    {page && <div className="interior-shade" aria-hidden="true" />}
    <Navigation page={page} />
    {page ? <main className="page" key={page}><Content /></main> : <Content />}
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
