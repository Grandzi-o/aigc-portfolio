import React, { useEffect, useId, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { href, routes, type Page } from './routes'

export function Navigation({ page }: { page: Page }) {
  const [open, setOpen] = useState(false)
  const menu = useId()
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', close)
    const contact = <a className="pill pill-primary nav-cta" href={href('contact')}
    aria-current={page === 'contact' ? 'page' : undefined} onClick={() => setOpen(false)}>联系我</a>

  return () => window.removeEventListener('keydown', close)
  }, [open])

  const links = routes.filter(route => route.path !== 'contact').map(({ path, label }) => (
    <a key={path} href={href(path)} onClick={() => setOpen(false)} aria-current={page === path ? 'page' : undefined}>{label}</a>
  ))

  const contact = <a className="pill pill-primary nav-cta" href={href('contact')}
    aria-current={page === 'contact' ? 'page' : undefined} onClick={() => setOpen(false)}>联系我</a>

  return (
    <header className={'topbar ' + (page ? 'topbar-solid' : '')}>
      <div className="topbar-inner">
        <a className="brand" href={href('')} aria-label="刘帅，返回首页">刘帅<span>.</span></a>
        <nav className="desktop-nav" aria-label="主导航">
          {links}
          {contact}
        </nav>
        <button className="menu-toggle" ref={toggle} type="button" aria-controls={menu}
          aria-expanded={open} aria-label={open ? '关闭导航' : '打开导航'} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <nav className="mobile-nav" id={menu} hidden={!open} aria-label="移动端导航">{links}{contact}</nav>
    </header>
  )
}

