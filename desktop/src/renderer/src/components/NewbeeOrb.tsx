import React from 'react'

interface NewbeeOrbProps {
  size?: number
  className?: string
  /** Disable the outer pulsing halo (e.g. inside tiny chips). */
  quiet?: boolean
  /** Rotate the amber palette (degrees) to give each built-in Agent its own hue. */
  hue?: number
}

/**
 * Newbeebot's animated assistant mark: a glowing amber orb with a rotating
 * light sweep and a pulsing halo. Drawn entirely in CSS/SVG (no external
 * asset, no upstream trademark) so it renders crisply from 16px favicon size
 * up to the 64px welcome logo. Respects prefers-reduced-motion via CSS.
 */
const NewbeeOrb: React.FC<NewbeeOrbProps> = ({ size = 32, className = '', quiet = false, hue = 0 }) => {
  const glyph = Math.max(10, Math.round(size * 0.56))
  return (
    <span
      className={`newbee-orb flex-shrink-0 ${quiet ? 'newbee-orb-quiet' : ''} ${className}`}
      style={{ width: size, height: size, filter: hue ? `hue-rotate(${hue}deg)` : undefined }}
      aria-hidden="true"
    >
      {!quiet && <span className="newbee-ring" />}
      <svg
        className="newbee-glyph"
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Four-point spark, deep espresso with a bright core */}
        <path
          d="M12 1.6c.6 4.9 2.5 7.4 8.4 8.4v4c-5.9 1-7.8 3.5-8.4 8.4h0c-.6-4.9-2.5-7.4-8.4-8.4v-4c5.9-1 7.8-3.5 8.4-8.4z"
          fill="#2a1c0c"
          stroke="rgba(255,255,255,.55)"
          strokeWidth="0.6"
        />
        <circle cx="12" cy="12" r="2.1" fill="#fff8dd" />
      </svg>
    </span>
  )
}

export default NewbeeOrb
