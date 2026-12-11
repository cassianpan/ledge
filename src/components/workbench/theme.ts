import { useEffect, useState } from 'react'

export type SiteTheme = 'light' | 'dark' | 'auto'
export type SiteStyle = 'satin' | 'warm'

const THEME_KEY = 'ledge-site-theme'
const STYLE_KEY = 'ledge-style'

function safeStorageGet(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeStorageSet(key: string, value: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // 浏览器禁用本地存储时降级为仅会话内生效
  }
}

function safeStorageRemove(key: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // 忽略受限存储环境下的删除异常
  }
}

export function readSiteTheme(): SiteTheme {
  if (typeof window === 'undefined') return 'auto'
  const stored = safeStorageGet(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  const attr = document.documentElement.dataset.theme
  if (attr === 'light' || attr === 'dark') return attr
  return 'auto'
}

export function readSiteStyle(): SiteStyle {
  if (typeof window === 'undefined') return 'satin'
  const attr = document.documentElement.dataset.style
  if (attr === 'warm') return 'warm'
  if (attr === 'satin') return 'satin'
  const stored = safeStorageGet(STYLE_KEY)
  return stored === 'warm' ? 'warm' : 'satin'
}

function runWithTransition(commit: () => void) {
  if (typeof document === 'undefined') return
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => void
  }
  const reduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (typeof doc.startViewTransition === 'function' && !reduced) {
    try {
      doc.startViewTransition(commit)
      return
    } catch {
      // 某些浏览器不支持 View Transitions 时回退同步切换
    }
  }
  commit()
}

export function applySiteTheme(next: SiteTheme) {
  runWithTransition(() => {
    const root = document.documentElement
    if (next === 'auto') {
      delete root.dataset.theme
      safeStorageRemove(THEME_KEY)
    } else {
      root.dataset.theme = next
      safeStorageSet(THEME_KEY, next)
    }
    window.dispatchEvent(new CustomEvent('ledge:theme-change', { detail: next }))
  })
}

export function applySiteStyle(next: SiteStyle) {
  runWithTransition(() => {
    document.documentElement.dataset.style = next
    safeStorageSet(STYLE_KEY, next)
    window.dispatchEvent(new CustomEvent('ledge:style-change', { detail: next }))
  })
}

// 与官网顶栏 ThemeToggle 保持双向实时同步（事件 + storage + MutationObserver）
export function useSiteAppearance() {
  const [theme, setThemeState] = useState<SiteTheme>('auto')
  const [style, setStyleState] = useState<SiteStyle>('satin')

  useEffect(() => {
    const sync = () => {
      setThemeState(readSiteTheme())
      setStyleState(readSiteStyle())
    }
    sync()

    const onThemeEvent = (e: Event) => {
      const detail = (e as CustomEvent<SiteTheme>).detail
      if (detail === 'light' || detail === 'dark' || detail === 'auto') {
        setThemeState(detail)
      } else {
        setThemeState(readSiteTheme())
      }
    }
    const onStyleEvent = (e: Event) => {
      const detail = (e as CustomEvent<SiteStyle>).detail
      if (detail === 'satin' || detail === 'warm') {
        setStyleState(detail)
      } else {
        setStyleState(readSiteStyle())
      }
    }

    window.addEventListener('ledge:theme-change', onThemeEvent)
    window.addEventListener('ledge:style-change', onStyleEvent)
    window.addEventListener('storage', sync)

    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-style'],
    })

    return () => {
      window.removeEventListener('ledge:theme-change', onThemeEvent)
      window.removeEventListener('ledge:style-change', onStyleEvent)
      window.removeEventListener('storage', sync)
      observer.disconnect()
    }
  }, [])

  return {
    theme,
    style,
    setTheme: (next: SiteTheme) => {
      setThemeState(next)
      applySiteTheme(next)
    },
    setStyle: (next: SiteStyle) => {
      setStyleState(next)
      applySiteStyle(next)
    },
  }
}
