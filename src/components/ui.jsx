import { useEffect, useRef } from 'react'

export function Reveal({ children, delay = 0, className = '', y = 24 }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      el.style.opacity = '1'
      el.style.transform = 'none'
      return
    }
    el.style.opacity = '0'
    el.style.transform = `translateY(${y}px)`
    el.style.transition = `opacity .8s cubic-bezier(.22,1,.36,1) ${delay}ms, transform .8s cubic-bezier(.22,1,.36,1) ${delay}ms`
    let io
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              el.style.opacity = '1'
              el.style.transform = 'translateY(0)'
              io.disconnect()
            }
          })
        },
        { threshold: 0.15 },
      )
      io.observe(el)
    } else {
      el.style.opacity = '1'
      el.style.transform = 'translateY(0)'
    }
    return () => io?.disconnect()
  }, [delay, y])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

export function Eyebrow({ children, light = false }) {
  return (
    <p
      className={`flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] ${
        light ? 'text-gold-400' : 'text-maroon-700'
      }`}
    >
      <span className="inline-block h-px w-8 bg-current opacity-70" aria-hidden="true" />
      {children}
      <span className="inline-block h-px w-8 bg-current opacity-70" aria-hidden="true" />
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  hindi,
  sub,
  dark = false,
  centered = true,
}) {
  return (
    <Reveal className={`${centered ? 'mx-auto text-center items-center' : 'text-left items-start'} flex max-w-3xl flex-col gap-4`}>
      {eyebrow && <Eyebrow light={dark}>{eyebrow}</Eyebrow>}
      <h2
        className={`font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl ${
          dark ? 'text-ivory-50' : 'text-maroon-800'
        }`}
      >
        {title}
      </h2>
      {hindi && (
        <p className={`font-hindi text-2xl ${dark ? 'text-gold-300' : 'text-gold-600'}`}>{hindi}</p>
      )}
      {sub && (
        <p className={`max-w-2xl text-base leading-relaxed sm:text-lg ${dark ? 'text-ivory-200/85' : 'text-ink-500'}`}>
          {sub}
        </p>
      )}
      <div className={`mt-1 flex items-center gap-2 ${centered ? 'justify-center' : 'justify-start'}`} aria-hidden="true">
        <span className="h-px w-14 bg-gold-500/70" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
        <span className="h-px w-14 bg-gold-500/70" />
      </div>
    </Reveal>
  )
}
