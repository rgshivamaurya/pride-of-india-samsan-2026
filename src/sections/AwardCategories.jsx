import { useState } from 'react'
import { ChevronDown, ArrowUpRight } from 'lucide-react'
import { CATEGORY_GROUPS } from '../data/categories.js'
import { Reveal, SectionHeading } from '../components/ui.jsx'

function CategoryCard({ cat }) {
  const Icon = cat.icon
  return (
    <article className="card-sheen group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-gold-500/25 bg-white p-5 shadow-[0_8px_30px_rgba(92,10,10,0.07)] transition duration-300 hover:-translate-y-1.5 hover:border-gold-500/70 hover:shadow-[0_20px_50px_rgba(92,10,10,0.16)]">
      <div className="flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-maroon-800 text-gold-400 transition group-hover:bg-maroon-700">
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </span>
        <span className="font-display text-3xl font-semibold text-maroon-800/15 transition group-hover:text-gold-500/50">
          {String(cat.no).padStart(2, '0')}
        </span>
      </div>
      <div>
        <p className="text-[10px] font-extrabold tracking-[0.24em] text-gold-600 uppercase">{cat.tag}</p>
        <h3 className="mt-1 font-display text-xl leading-snug font-semibold text-maroon-900">{cat.title}</h3>
      </div>
      <p className="text-sm leading-relaxed text-ink-500">{cat.description}</p>
      <a
        href="#nominate"
        className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-extrabold tracking-[0.18em] text-maroon-700 uppercase transition hover:text-gold-600"
        aria-label={`Nominate for ${cat.title}`}
      >
        Nominate <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300 transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
    </article>
  )
}

export default function AwardCategories() {
  const [openGroup, setOpenGroup] = useState(CATEGORY_GROUPS[0].id)

  return (
    <section id="categories" className="relative bg-ivory-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Award Categories"
          title="20 Ways to Celebrate Excellence"
          hindi="बीस श्रेणियाँ, एक मंच"
          sub="One platform. Twenty categories. Countless stories of impact."
        />

        {/* Desktop: grouped grids */}
        <div className="mt-14 hidden flex-col gap-12 lg:flex">
          {CATEGORY_GROUPS.map((g, gi) => (
            <Reveal key={g.id} delay={gi * 60}>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-maroon-800/10 pb-4">
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.28em] text-gold-600 uppercase">
                    Group {gi + 1} · {g.hindi}
                  </p>
                  <h3 className="font-display mt-1 text-3xl font-semibold text-maroon-800">{g.title}</h3>
                  <p className="mt-1 text-sm text-ink-500">{g.description}</p>
                </div>
                <span className="rounded-full border border-gold-500/40 px-4 py-1.5 text-xs font-bold tracking-widest text-maroon-700 uppercase">
                  {g.categories.length} Awards
                </span>
              </div>
              <div className="grid grid-cols-4 gap-5">
                {g.categories.map((c) => (
                  <CategoryCard key={c.no} cat={c} />
                ))}
              </div>
            </Reveal>
          ))}
        </div>

        {/* Mobile / tablet: accordion */}
        <div className="mt-10 flex flex-col gap-4 lg:hidden">
          {CATEGORY_GROUPS.map((g) => {
            const open = openGroup === g.id
            return (
              <div key={g.id} className="overflow-hidden rounded-2xl border border-maroon-800/15 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenGroup(open ? '' : g.id)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-3 bg-maroon-800 px-5 py-4 text-left"
                >
                  <span>
                    <span className="block text-[10px] font-bold tracking-[0.26em] text-gold-300 uppercase">
                      {g.hindi}
                    </span>
                    <span className="font-display block text-xl font-semibold text-ivory-50">{g.title}</span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-gold-300 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <div className="flex flex-col gap-4 p-4">
                    <p className="text-sm text-ink-500">{g.description}</p>
                    {g.categories.map((c) => (
                      <CategoryCard key={c.no} cat={c} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
