import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import IntroSplash from './IntroSplash.jsx'
import { nav, site } from '../data/site.js'

function Logo({ small = false }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="AUCIS home">
      <img
        src="/aucis-mark.png"
        alt=""
        width="44"
        height="44"
        decoding="async"
        data-logo-target
        className={small ? 'h-9 w-9 shrink-0' : 'h-10 w-10 shrink-0 sm:h-11 sm:w-11'}
        
      />
      <span className="min-w-0 leading-none">
        <span className="block font-display text-[1.45rem] font-extrabold tracking-[-0.02em] text-ink">
          AUCIS
        </span>
        <span className="mt-1 block truncate text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-body">
          Air University · Kamra
        </span>
      </span>
    </Link>
  )
}

/** Scroll to the top on a new page, or to #section when the link has one. */
function useScrollManager(pathname, hash) {
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return undefined
    }
    // Pages load lazily, so wait a few frames for the section to exist.
    let tries = 0
    let frame = 0
    const find = () => {
      const el = document.getElementById(hash.slice(1))
      if (el) el.scrollIntoView({ block: 'start' })
      else if (tries++ < 30) frame = requestAnimationFrame(find)
    }
    find()
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])
}

export default function Layout() {
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)

  useScrollManager(pathname, hash)

  // Close the phone menu on navigation and when the screen gets wide.
  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64rem)')
    const onChange = () => mq.matches && setOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Stop the page scrolling behind the open phone menu.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const navClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-[0.95rem] font-medium transition ${
      isActive ? 'text-brand' : 'text-ink hover:text-brand'
    }`

  return (
    <div className="flex min-h-screen flex-col">
      <IntroSplash />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-line bg-page/95 backdrop-blur supports-[backdrop-filter]:bg-page/85">
        <div className="container-page flex min-h-[var(--header-h)] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <Link to="/join" className="btn-primary hidden sm:inline-flex">
              Join AUCIS
              <Icon name="arrowUpRight" size={16} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid h-11 w-11 place-items-center rounded-md border border-line text-ink lg:hidden"
            >
              <Icon name={open ? 'close' : 'menu'} size={20} />
            </button>
          </div>
        </div>

        {open && (
          <div
            id="mobile-menu"
            className="max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-line bg-page lg:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex flex-col py-3">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-[3rem] items-center justify-between border-b border-line text-base font-medium ${
                      isActive ? 'text-brand' : 'text-ink'
                    }`
                  }
                >
                  {item.label}
                  <Icon name="arrowRight" size={16} className="text-muted" />
                </NavLink>
              ))}
              <Link to="/join" className="btn-primary mt-4 w-full">
                Join AUCIS
                <Icon name="arrowUpRight" size={16} />
              </Link>
            </nav>
          </div>
        )}
      </header>
        {pathname !== '/contact' && (
      <div className="border-b border-line bg-tint">
        <p className="container-page py-2.5 text-center text-[0.85rem] leading-snug text-body">
          For Queries Email{' '}
                    <a href={site.emailHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
            {site.email}
          </a>{' '}
          or{' '}
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand hover:underline"
          >
            join our WhatsApp community
          </a>
          .
        </p>
      </div>)}

      <main id="main" className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="border-t border-line bg-page">
        <div className="container-page grid gap-10 py-12 md:grid-cols-[1.3fr_1fr] md:items-start">
          <div>
            <p className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em] text-brand">
              AUCIS
            </p>
            <p className="mt-3 text-sm leading-relaxed text-body">
              {site.fullName}
              <br />
              {site.campusLong}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {site.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline min-h-[2.5rem] px-3.5 py-2 text-sm"
                >
                  <Icon name={social.icon || 'arrowUpRight'} size={16} />
                  {social.label}
                </a>
              ))}
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline min-h-[2.5rem] px-3.5 py-2 text-sm"
              >
                <Icon name="whatsapp" size={16} />
                WhatsApp
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end md:self-center">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-1 text-sm text-ink transition hover:text-brand"
              >
                {item.label}
              </Link>
            ))}
            <Link to="/join" className="py-1 text-sm text-ink transition hover:text-brand">
              Join the society
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 py-1 text-sm text-ink transition hover:text-brand"
            >
              Back to top
              <Icon name="arrowUp" size={14} />
            </button>
          </nav>
        </div>

        <div className="container-page">
          <div className="flex flex-col gap-2 border-t border-line py-5 text-[0.8rem] text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} AUCIS · {site.location.line1}
            </span>
            <span>Curiosity is a good place to start.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
