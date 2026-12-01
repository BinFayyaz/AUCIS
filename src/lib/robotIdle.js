
import { useCallback, useEffect, useState } from 'react'

const WELCOME_THRESHOLD = 30 * 60 * 1000
const STORAGE_KEY = 'aucis_last_visit'

/** Duration of each remaining animation, in seconds. */
export const IDLE_DURATIONS = {
  'apple-juggle': 10,
  twirl: 4.5,
  greeting: 3.5,
  stretch: 4,
  'look-around': 4,
  bounce: 4,
  clap: 4,
  shrug: 3,
  nod: 3,
  peek: 3.4,
  'foot-tap': 3.2,
}

/**
 * Random idle performances are disabled.
 * Keeps the existing interface compatible with FlyingRobot.jsx.
 */
export function useRobotIdle({ enabled = true }) {
  const [idleAnimation, setIdleAnimation] = useState(null)

  const onAnimationComplete = useCallback(() => {
    setIdleAnimation(null)
  }, [])

  useEffect(() => {
    if (!enabled) {
      setIdleAnimation(null)
    }
  }, [enabled])

  return { idleAnimation, onAnimationComplete }
}

/**
 * Controls the robot's welcome animation.
 */
export function useWelcomeAnimation() {
  const [shouldGreet, setShouldGreet] = useState(false)

  useEffect(() => {
    const now = Date.now()
    const last = localStorage.getItem(STORAGE_KEY)

    localStorage.setItem(STORAGE_KEY, String(now))

    if (!last || now - parseInt(last, 10) >= WELCOME_THRESHOLD) {
      setShouldGreet(true)
    }
  }, [])

  const onGreetingComplete = useCallback(() => {
    setShouldGreet(false)
  }, [])

  return { shouldGreet, onGreetingComplete }
}
