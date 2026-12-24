import React, { useEffect, useMemo, useState } from 'react'

const FLAKE_COUNT = 36

interface Flake {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  blur: boolean
}

// Deterministic pseudo-random values so the snowfall looks the same on every
// launch (no hydration / layout jitter) without pulling in a dependency.
function makeFlakes(): Flake[] {
  const rnd = (i: number, salt: number) => {
    const x = Math.sin((i + 1) * 127.1 + salt * 311.7) * 43758.5453
    return x - Math.floor(x)
  }
  return Array.from({ length: FLAKE_COUNT }, (_, i) => ({
    left: +(rnd(i, 1) * 100).toFixed(2),
    size: +(4 + rnd(i, 2) * 7).toFixed(1),
    duration: +(10 + rnd(i, 3) * 12).toFixed(1),
    delay: +(-rnd(i, 4) * 22).toFixed(1),
    drift: +((rnd(i, 5) - 0.5) * 160).toFixed(0),
    opacity: +(0.35 + rnd(i, 6) * 0.45).toFixed(2),
    blur: rnd(i, 7) > 0.75,
  }))
}

/**
 * Festive snowfall overlay. Shown only while the active theme is the
 * Christmas / New Year theme (`data-theme="christmas"`), read straight from
 * <html> with a MutationObserver so it follows theme switches made anywhere
 * in the app. Purely decorative: fixed, pointer-events none, hidden when the
 * user prefers reduced motion.
 */
const Snowfall: React.FC = () => {
  const [active, setActive] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'christmas',
  )
  const flakes = useMemo(makeFlakes, [])

  useEffect(() => {
    const root = document.documentElement
    const sync = () => setActive(root.getAttribute('data-theme') === 'christmas')
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  if (!active) return null

  return (
    <div className="snowfall-layer" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              filter: f.blur ? 'blur(1px)' : undefined,
              '--snow-drift': `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}

export default Snowfall
