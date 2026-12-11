import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export type ResolvedTheme = 'light' | 'dark'
export type UiStyle = 'satin' | 'warm'

const THEME_STORAGE_KEY = 'ledge-site-theme'
const STYLE_STORAGE_KEY = 'ledge-style'

const STYLE_OPTIONS: readonly { value: UiStyle; label: string; title: string }[] = [
  { value: 'satin', label: '净灰', title: '净灰 Satin（默认）' },
  { value: 'warm', label: '暖纸', title: '暖纸 Warm（经典）' },
]

function getResolvedTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  const explicit = document.documentElement.dataset.theme
  if (explicit === 'dark' || explicit === 'light') return explicit
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getCurrentStyle(): UiStyle {
  if (typeof window === 'undefined') return 'satin'
  return document.documentElement.dataset.style === 'warm' ? 'warm' : 'satin'
}

function runWithViewTransition(commit: () => void) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => void
  }
  if (
    typeof doc.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    try {
      doc.startViewTransition(commit)
      return
    } catch {
      // 回退同步切换
    }
  }
  commit()
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ResolvedTheme>('light')
  const [style, setStyle] = useState<UiStyle>('satin')

  useEffect(() => {
    const syncFromDom = () => {
      setTheme(getResolvedTheme())
      setStyle(getCurrentStyle())
    }
    syncFromDom()

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onMediaChange = () => {
      if (!document.documentElement.dataset.theme) {
        setTheme(media.matches ? 'dark' : 'light')
      }
    }

    const onStyleEvent = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail
      if (detail === 'satin' || detail === 'warm') {
        setStyle(detail)
      } else {
        setStyle(getCurrentStyle())
      }
    }

    const onThemeEvent = () => {
      setTheme(getResolvedTheme())
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) {
        const storedTheme = localStorage.getItem(THEME_STORAGE_KEY)
        if (storedTheme === 'light' || storedTheme === 'dark') {
          document.documentElement.dataset.theme = storedTheme
        } else {
          delete document.documentElement.dataset.theme
        }
        setTheme(getResolvedTheme())
      }
      if (event.key === STYLE_STORAGE_KEY || event.key === 'ledge-site-style' || event.key === null) {
        const storedStyle =
          localStorage.getItem(STYLE_STORAGE_KEY) || localStorage.getItem('ledge-site-style')
        const nextStyle: UiStyle = storedStyle === 'warm' ? 'warm' : 'satin'
        document.documentElement.dataset.style = nextStyle
        setStyle(nextStyle)
      }
    }

    const observer = new MutationObserver(syncFromDom)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-style'],
    })

    media.addEventListener('change', onMediaChange)
    window.addEventListener('ledge:style-change', onStyleEvent)
    window.addEventListener('ledge:theme-change', onThemeEvent)
    window.addEventListener('storage', onStorage)

    return () => {
      observer.disconnect()
      media.removeEventListener('change', onMediaChange)
      window.removeEventListener('ledge:style-change', onStyleEvent)
      window.removeEventListener('ledge:theme-change', onThemeEvent)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  function selectStyle(next: UiStyle) {
    if (next === style) return
    runWithViewTransition(() => {
      document.documentElement.dataset.style = next
      try {
        localStorage.setItem(STYLE_STORAGE_KEY, next)
      } catch {
        // 忽略受限存储环境
      }
      setStyle(next)
      window.dispatchEvent(new CustomEvent('ledge:style-change', { detail: next }))
    })
  }

  function toggleTheme() {
    const next: ResolvedTheme = theme === 'dark' ? 'light' : 'dark'
    runWithViewTransition(() => {
      document.documentElement.dataset.theme = next
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // 忽略受限存储环境
      }
      setTheme(next)
      window.dispatchEvent(new CustomEvent('ledge:theme-change', { detail: next }))
    })
  }

  return (
    <div className="flex items-center gap-1.5">
      <div
        role="group"
        aria-label="界面风格"
        className="inline-flex h-7 items-center gap-0.5 rounded-[7px] bg-soft p-0.5"
      >
        {STYLE_OPTIONS.map((option) => {
          const active = style === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              title={option.title}
              onClick={() => selectStyle(option.value)}
              className={`ui-pressable inline-flex h-6 cursor-pointer items-center rounded-[5px] px-2 text-micro transition-colors duration-120 ${
                active ? 'bg-surface font-medium text-ink shadow-seg' : 'text-ink3 hover:bg-sel'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? '切换为浅色外观' : '切换为深色外观'}
        title={theme === 'dark' ? '切换为浅色外观' : '切换为深色外观'}
        className="ui-pressable inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink2 transition-colors duration-120 hover:bg-hover"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4" strokeWidth={1.65} />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.65} />
        )}
      </button>
    </div>
  )
}
