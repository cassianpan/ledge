import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

interface CopyButtonProps {
  text: string
  label?: string
  copiedLabel?: string
  variant?: 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  className?: string
}

export function CopyButton({
  text,
  label = '复制',
  copiedLabel = '已复制',
  variant = 'secondary',
  size = 'md',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const sizeClass = size === 'sm' ? 'h-7 px-2.5 text-meta gap-1.5' : 'h-8 px-3 text-ui gap-1.5'
  const variantClass =
    variant === 'secondary'
      ? 'border border-line2 bg-surface text-ink hover:bg-hover'
      : 'text-ink2 hover:bg-hover'

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`ui-pressable inline-flex items-center justify-center rounded-md font-medium transition-colors duration-120 cursor-pointer ${sizeClass} ${variantClass} ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-ok" strokeWidth={1.8} />
      ) : (
        <Copy className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  )
}
