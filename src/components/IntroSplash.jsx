import { useLayoutEffect, useRef, useState } from 'react'

const SEEN_KEY = 'aucis-intro-seen'

// Play once per visit (not on every page change), and never for people
// who asked their system for less motion.
function shouldPlay() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return sessionStorage.getItem(SEEN_KEY) !== '1'
  } catch {
    return false
  }
}

/**
 * Opening animation: the AUCIS logo appears big in the middle of the screen,
 * then shrinks and flies into its place in the header while the page fades in.
 * The header logo must have the attribute data-logo-target.
 * Click / tap / Esc skips it.
 */
export default function IntroSplash() {
  const [show, setShow] = useState(shouldPlay)
  const bgRef = useRef(null)
  const logoRef = useRef(null)
  const textRef = useRef(null)

  useLayoutEffect(() => {
    if (!show) return undefined

    const root = document.documentElement
    root.dataset.intro = 'playing'
    document.body.style.overflow = 'hidden'

    const anims = []
    const timers = []
    let done = false

    const finish = () => {
      if (done) return
      done = true
      timers.forEach(clearTimeout)
      delete root.dataset.intro
      document.body.style.overflow = ''
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        /* storage blocked: it will just play again next time */
      }
      window.dispatchEvent(new Event('aucis:intro-done'))
      setShow(false)
    }

    const logo = logoRef.current
    const text = textRef.current
    const bg = bgRef.current
    if (!logo?.animate) {
      finish()
      return undefined
    }

    // 1. Logo pops in, then the name fades up under it.
    anims.push(
      logo.animate(
        [
          { opacity: 0, transform: 'scale(0.7)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 650, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)', fill: 'both' },
      ),
      text.animate(
        [
          { opacity: 0, transform: 'translateY(0.6rem)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 500, delay: 250, easing: 'ease-out', fill: 'both' },
      ),
    )

    // 2. Fly into the header.
    const fly = () => {
      const target = document.querySelector('[data-logo-target]')
      if (!target || done) return finish()
      const from = logo.getBoundingClientRect()
      const to = target.getBoundingClientRect()
      const dx = to.left + to.width / 2 - (from.left + from.width / 2)
      const dy = to.top + to.height / 2 - (from.top + from.height / 2)
      const scale = to.width / from.width

      const move = logo.animate(
        [
          { transform: 'translate(0, 0) scale(1)' },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        ],
        { duration: 850, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' },
      )
      anims.push(
        move,
        text.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-in', fill: 'forwards' }),
        bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, delay: 250, easing: 'ease-out', fill: 'forwards' }),
      )
      move.onfinish = finish
    }
    timers.push(setTimeout(fly, 1300))
    // Safety net: never block the page for long.
    timers.push(setTimeout(finish, 4000))

    const onKey = (e) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      timers.forEach(clearTimeout)
      anims.forEach((a) => a.cancel())
      delete root.dataset.intro
      document.body.style.overflow = ''
    }
  }, [show])

  if (!show) return null

  return (
    <div
      className="fixed inset-0 z-[100] cursor-pointer"
      onClick={() => {
        // Let a click skip the intro straight away.
        document.documentElement.removeAttribute('data-intro')
        window.dispatchEvent(new Event('aucis:intro-done'))
        try {
          sessionStorage.setItem(SEEN_KEY, '1')
        } catch {
          /* ignore */
        }
        document.body.style.overflow = ''
        setShow(false)
      }}
      aria-hidden="true"
    >
      <div ref={bgRef} className="blueprint absolute inset-0" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
        <img
          ref={logoRef}
          src="/aucis-mark.png"
          alt=""
          width="384"
          height="384"
          className="h-32 w-32 sm:h-40 sm:w-40"
          style={{ opacity: 0, willChange: 'transform' }}
        />
        <div ref={textRef} className="mt-5 text-center" style={{ opacity: 0 }}>
          <p className="font-display text-[clamp(2.4rem,1.8rem+2.5vw,3.6rem)] font-extrabold leading-none tracking-[0.02em] text-brand">
            AUCIS
          </p>
          <p className="mt-2 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-body sm:text-[0.8rem]">
            Computing &amp; Innovation Society
          </p>
        </div>
      </div>
    </div>
  )
}