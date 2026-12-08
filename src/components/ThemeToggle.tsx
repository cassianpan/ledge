import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'

type Theme = 'light' | 'dark'

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const explicit = document.documentElement.dataset.theme
  if (explicit === 'dark' || explicit === 'light') return explicit
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      localStorage.setItem('ledge-site-theme', next)
      setTheme(next)
    }

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void
    }
    if (
      typeof doc.startViewTransition === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      doc.startViewTransition(apply)
    } else {
      apply()
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? '切换为浅色外观' : '切换为深色外观'}
      title={theme === 'dark' ? '切换为浅色外观' : '切换为深色外观'}
      className="ui-pressable inline-flex h-8 w-8 items-center justify-center rounded-md text-ink2 transition-colors duration-120 hover:bg-hover cursor-pointer"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" strokeWidth={1.65} /> : <Moon className="h-4 w-4" strokeWidth={1.65} />}
    </button>
  )
}
