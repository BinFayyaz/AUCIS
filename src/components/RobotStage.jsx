import { useEffect, useRef, useState } from 'react'

// Each gesture can have one line or a list. With a list, the robot picks
// one at random (and never the same line twice in a row).
const DEFAULT_LINES = {
  Wave: 'Hi! Welcome to AUCIS.',
  ThumbsUp: [
    'Every department is welcome here.',
    'Built something cool? Show it off at AUCIS!',
  ],
  Yes: [
    'Got an idea? Let’s build it together.',
    'Learn something new at our next workshop.',
    'Every expert was once a beginner. Start today!',
  ],
  Jump: 'Let’s go!',
}

const TAP_ORDER = ['ThumbsUp', 'Yes', 'Wave', 'Jump']

import { afterIntro } from '../lib/robotEvents.js'

export { robotSay } from '../lib/robotEvents.js'

function canUseWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

/**
 * The 3D robot in a responsive box. three.js loads only after the page has
 * painted, and the robot pauses whenever it is scrolled out of view.
 * The box takes its size from the parent (no fixed px / vw), so zoom is safe.
 */
export default function RobotStage({ lines = DEFAULT_LINES, greeting, className = '', hint = 'Tap the robot' }) {
  const boxRef = useRef(null)
  const apiRef = useRef(null)
  const tapRef = useRef(0)
  const bubbleTimer = useRef(0)
  const [status, setStatus] = useState('loading') // loading | ready | fallback
  const [bubble, setBubble] = useState(null)
  const lastLine = useRef('')
  const linesRef = useRef(lines)
  linesRef.current = lines

  useEffect(() => {
    const box = boxRef.current
    if (!box) return undefined
    if (!canUseWebGL()) {
      setStatus('fallback')
      return undefined
    }

    let disposed = false
    let io = null
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const pickLine = (gesture) => {
      const entry = linesRef.current[gesture]
      if (!Array.isArray(entry)) return entry
      const options = entry.filter((line) => line !== lastLine.current)
      return options[Math.floor(Math.random() * options.length)] || entry[0]
    }

    const showBubble = (gesture, message) => {
      const text = message || pickLine(gesture)
      if (!text) return
      lastLine.current = text
      window.clearTimeout(bubbleTimer.current)
      setBubble({ text, key: Date.now() })
      bubbleTimer.current = window.setTimeout(() => setBubble(null), 3800)
    }

    const boot = async () => {
      try {
        const { createRobotScene } = await import('../lib/robotScene.js')
        if (disposed) return
        const api = await createRobotScene(box, {
          url: '/models/robot.glb',
          reducedMotion: reduced,
          onGesture: showBubble,
        })
        if (disposed) {
          api.dispose()
          return
        }
        apiRef.current = api
        setStatus('ready')

        let greeted = false
        io = new IntersectionObserver(
          ([entry]) => {
            api.setActive(entry.isIntersecting)
            if (entry.isIntersecting && !greeted) {
                           greeted = true
              // Wait for the opening logo intro so the wave is not hidden behind it.
              afterIntro(() => {
                if (disposed) return
                api.greet(greeting)
                if (reduced) showBubble('Wave', greeting)
              })
            }
          },
          { threshold: 0.15 },
        )
        io.observe(box)
      } catch {
        if (!disposed) setStatus('fallback')
      }
    }

    // Let the text and layout paint first, then bring in three.js.
    const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 200))
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout
    const handle = idle(boot, { timeout: 1200 })

    const onRobotEvent = (e) => {
      const { gesture, message } = e.detail || {}
      if (!apiRef.current?.gesture(gesture, { message })) showBubble(gesture, message)
    }
    window.addEventListener('aucis:robot', onRobotEvent)

    return () => {
      disposed = true
      cancelIdle(handle)
      io?.disconnect()
      window.removeEventListener('aucis:robot', onRobotEvent)
      window.clearTimeout(bubbleTimer.current)
      apiRef.current?.dispose()
      apiRef.current = null
    }
  }, [greeting])

  const onTap = () => {
    const api = apiRef.current
    if (!api) return
    const name = TAP_ORDER[tapRef.current % TAP_ORDER.length]
    if (api.gesture(name)) tapRef.current += 1
  }

  return (
    <div className={`relative h-full w-full ${className}`}>
      {/* Speech bubble */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-4" aria-live="polite">
        {bubble && (
          <p key={bubble.key} className="robot-bubble max-w-[16rem] rounded-lg border border-line bg-card px-4 py-2.5 text-center text-[0.88rem] font-medium leading-snug text-ink shadow-[0_10px_30px_-12px_rgba(7,85,190,0.35)]">
            {bubble.text}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onTap}
        aria-label="AUCIS robot mascot. Press to see a gesture."
        className="absolute inset-0 block h-full w-full cursor-pointer rounded-lg"
        disabled={status !== 'ready'}
      >
        <span ref={boxRef} className={`robot-canvas absolute inset-0 ${status === 'ready' ? 'is-ready' : ''}`} />
      </button>

      {status !== 'ready' && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
          <img
            src="/aucis-mark.png"
            alt=""
            width="384"
            height="384"
            className={`w-[38%] max-w-[10rem] ${status === 'loading' ? 'animate-pulse opacity-60' : 'opacity-90'}`}
          />
        </div>
      )}

      {status === 'ready' && hint && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[0.72rem] font-medium uppercase tracking-[0.14em] text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
