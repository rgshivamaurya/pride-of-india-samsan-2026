import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { NAV_LINKS } from '../data/categories.js'
import { useScrolled } from '../hooks/hooks.js'

function Wordmark() {
  return (
    <a href="#top" className="group flex items-center gap-3" aria-label="Pride of India Samman 2026 — home">
      <img
        src="/logo.webp"
        alt="Pride of India Samman 2026 logo"
        className="h-10 w-10 rounded-full border border-gold-500/70 object-cover shadow-[0_0_24px_rgba(212,175,55,0.35)]"
        width="40"
        height="40"
      />
      <span className="leading-tight">
        <span className="block text-[10px] font-bold tracking-[0.28em] text-gold-300 uppercase">
          Pride of India
        </span>
        <span className="font-display block text-lg font-semibold tracking-wide text-ivory-50">
          सम्मान <span className="text-gold-400">2026</span>
        </span>
      </span>
    </a>
  )
}

export default function Navbar() {
  const scrolled = useScrolled(30)
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Parent-brand micro bar */}
      <div className="bg-maroon-950/95 text-center text-[10px] font-semibold tracking-[0.24em] text-ivory-200/80 uppercase backdrop-blur sm:text-[11px]">
        <p className="px-4 py-1.5">
          A <span className="text-gold-300">Delhi Chhatra Sansad</span> Initiative · Presented by Uttar Pradesh Chhatra Sansad × Unicoach
        </p>
      </div>

      <nav
        aria-label="Primary"
        className={`transition-all duration-500 ${
          scrolled
            ? 'border-b border-gold-500/20 bg-maroon-950/85 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-black/55 to-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Wordmark />

          <ul className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group relative text-sm font-semibold tracking-wide text-ivory-100/90 transition hover:text-gold-300"
                >
                  {l.label}
                  <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold-400 transition-all duration-300 group-hover:w-full" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <a
              href="#nominate"
              className="card-sheen hidden rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-2.5 text-sm font-extrabold tracking-wide text-maroon-950 uppercase shadow-[0_8px_30px_rgba(212,175,55,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(212,175,55,0.45)] sm:inline-flex"
            >
              Nominate Now
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="grid h-11 w-11 place-items-center rounded-full border border-ivory-100/25 text-ivory-50 lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-gold-500/15 bg-maroon-950/97 px-4 pt-2 pb-6 backdrop-blur-xl lg:hidden">
            <ul className="flex flex-col">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-ivory-100/10 py-3.5 font-display text-2xl text-ivory-50 transition hover:text-gold-300"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#nominate"
              onClick={() => setOpen(false)}
              className="mt-4 block rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-3.5 text-center text-sm font-extrabold tracking-widest text-maroon-950 uppercase"
            >
              Nominate Now — नामांकन करें
            </a>
          </div>
        )}
      </nav>
    </header>
  )
}
