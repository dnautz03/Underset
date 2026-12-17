import { useId } from 'react'
import { VINYL as V } from './vinyl-spec'

/** The Underset record ("Less digging. More mixing.") as SVG. Same drawing as the 3D hero's face. */
export function VinylArt({ className = '', sheen = true }: { className?: string; sheen?: boolean }) {
  const id = useId().replace(/:/g, '')
  const c = V.centre
  const r = V.textRadius
  return (
    <svg viewBox={`0 0 ${V.size} ${V.size}`} className={className} aria-hidden>
      <defs>
        <path id={`ring-${id}`} d={`M${c} ${c}m-${r} 0a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 -${r * 2} 0`} />
        <linearGradient id={`sheen-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx={c} cy={c} r={V.discRadius} fill={V.discColor} />
      {V.grooves.map((g) => (
        <circle key={g} cx={c} cy={c} r={g} fill="none" stroke={V.grooveColor} strokeWidth={V.grooveWidth} />
      ))}
      {sheen && <circle cx={c} cy={c} r={V.discRadius} fill={`url(#sheen-${id})`} />}
      <circle cx={c} cy={c} r={V.labelRadius} fill={V.labelColor} />
      <text fill={V.textColor} fontSize={V.textSize} fontWeight="700" fontFamily="JetBrains Mono Variable, monospace">
        <textPath href={`#ring-${id}`} textLength={V.textLength} lengthAdjust="spacingAndGlyphs">
          {V.text}
        </textPath>
      </text>
      <circle cx={c} cy={c} r={V.holeRadius} fill={V.holeColor} />
    </svg>
  )
}
