import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'

const STORAGE_KEY = 'aucis-theme'

function readTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

/** Sun/moon switch in the header. The choice is remembered between visits. */
export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0a121f' : '#0755be')
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* storage blocked — the theme still applies for this visit */
    }
  }, [theme])

  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`grid h-11 w-11 place-items-center rounded-md text-ink transition hover:bg-soft ${className}`}
    >
      <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={19} />
    </button>
  )
}
