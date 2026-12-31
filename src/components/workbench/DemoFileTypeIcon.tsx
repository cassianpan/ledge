// 静态几何路径 AST 文件类型图标（抽自 @pierre/trees@1.5.0，Apache-2.0，零硬编码色值，仅映射语义令牌）

export type DemoFileIconExt = 'ts' | 'sql' | 'md'

type ToneKey = 'kw' | 'str' | 'fn' | 'num' | 'com' | 'ink3'

interface IconPathElement {
  readonly d: string
  readonly opacity?: number
  readonly fillRule?: 'evenodd' | 'nonzero'
  readonly clipRule?: 'evenodd' | 'nonzero'
}

interface DemoFileIconSpec {
  readonly tone: ToneKey
  readonly elements: readonly IconPathElement[]
}

const TONE_CLASS: Record<ToneKey, string> = {
  kw: 'text-syn-kw',
  str: 'text-syn-str',
  fn: 'text-syn-fn',
  num: 'text-syn-num',
  com: 'text-syn-com',
  ink3: 'text-ink3',
}

const DEMO_FILE_ICONS: Record<DemoFileIconExt | 'default', DemoFileIconSpec> = {
  ts: {
    tone: 'fn',
    elements: [
      {
        d: 'M8 1C2.24 1 1 2.24 1 8s1.24 7 7 7 7-1.24 7-7-1.24-7-7-7',
        opacity: 0.2,
      },
      {
        d: 'M8.1 9.64h.95c.04.62.28.76 1.28.76s1.2-.14 1.2-.85c0-.66-.2-.85-1.2-1.07-1.79-.38-2.18-.7-2.18-1.86C8.15 5.3 8.54 5 10.31 5c1.67 0 2.04.26 2.07 1.42h-.95c-.02-.43-.23-.53-1.1-.53-1 0-1.22.14-1.22.74 0 .52.22.7 1.24.92 1.76.38 2.15.73 2.15 2 0 1.44-.4 1.75-2.24 1.75-1.8 0-2.18-.3-2.15-1.66m-3 1.57V5.99H3.5v-.9h4.21v.9H6.1v5.22z',
      },
    ],
  },
  sql: {
    tone: 'fn',
    elements: [
      {
        d: 'M14.953 9.733a12.4 12.4 0 0 1-.244 1.936c-.207.933-.532 1.58-.996 2.044s-1.11.789-2.044.996C10.73 14.918 9.533 15 8 15s-2.73-.082-3.669-.291c-.933-.207-1.58-.532-2.044-.996s-.789-1.11-.996-2.044c-.122-.547-.2-1.182-.244-1.92q.23.364.532.667c.64.639 1.482 1.031 2.533 1.265 1.046.232 2.33.315 3.884.315 1.555 0 2.838-.083 3.884-.315 1.051-.234 1.893-.626 2.532-1.265a4 4 0 0 0 .541-.683',
      },
      {
        d: 'M14.93 5.924c-.046.663-.118 1.24-.23 1.743-.207.932-.532 1.579-.995 2.042s-1.11.789-2.042.996c-.938.209-2.135.291-3.667.291-1.531 0-2.729-.082-3.667-.29-.932-.208-1.579-.534-2.042-.997s-.789-1.11-.996-2.042a12 12 0 0 1-.227-1.683l.016-.188a4 4 0 0 0 .5.62c.638.639 1.48 1.031 2.532 1.265 1.046.232 2.33.315 3.884.315 1.555 0 2.838-.083 3.884-.315 1.051-.234 1.893-.626 2.532-1.265.192-.192.357-.404.506-.633z',
      },
      {
        d: 'M8 1c1.533 0 2.73.082 3.669.291.933.207 1.58.533 2.044.996.403.404.904.944.91 1.695.004.764-.509 1.318-.918 1.727-.463.463-1.11.789-2.042.996-.938.209-2.135.291-3.667.291-1.531 0-2.729-.082-3.667-.29-.932-.208-1.579-.534-2.042-.997-.406-.406-.915-.953-.915-1.71 0-.758.509-1.305.915-1.712.464-.463 1.11-.789 2.044-.996C5.27 1.082 6.467 1 8 1',
      },
    ],
  },
  md: {
    tone: 'fn',
    elements: [
      {
        d: 'M1 12V4h2l2 2.5L7 4h2v8H7V7.5l-2 2-2-2V12zm9-3 3 3.5L16 9h-2V4h-2v5z',
      },
    ],
  },
  default: {
    tone: 'ink3',
    elements: [
      {
        d: 'M8 1v3a3 3 0 0 0 3 3h3v5.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 12.5v-9A2.5 2.5 0 0 1 4.5 1z',
        opacity: 0.4,
      },
      {
        d: 'M9.5 1a.5.5 0 0 1 .354.146l4 4A.5.5 0 0 1 14 5.5V6h-3a2 2 0 0 1-2-2V1z',
      },
    ],
  },
}

export function DemoFileTypeIcon({
  ext,
  size = 13,
  className = '',
}: {
  ext?: DemoFileIconExt | string
  size?: number
  className?: string
}) {
  const normalized = ext?.toLowerCase()
  const spec =
    normalized === 'ts' || normalized === 'sql' || normalized === 'md'
      ? DEMO_FILE_ICONS[normalized]
      : DEMO_FILE_ICONS.default

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${TONE_CLASS[spec.tone]} ${className}`}
    >
      {spec.elements.map((el, idx) => (
        <path
          key={idx}
          d={el.d}
          fill="currentColor"
          fillRule={el.fillRule}
          clipRule={el.clipRule}
          opacity={el.opacity}
        />
      ))}
    </svg>
  )
}
