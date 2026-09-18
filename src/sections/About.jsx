import { Reveal } from '../components/ui.jsx'
import { TRUST_STATS } from '../data/categories.js'

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-ivory-50 py-20 sm:py-28">
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full border border-gold-500/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-16 -right-16 h-72 w-72 rounded-full border border-gold-500/20"
        aria-hidden="true"
      />
      <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8">
        <Reveal>
          <p className="text-[11px] font-bold tracking-[0.32em] text-gold-600 uppercase">
            Tradition&nbsp;&nbsp;|&nbsp;&nbsp;Talent&nbsp;&nbsp;|&nbsp;&nbsp;Transformation
          </p>
          <h2 className="font-display mt-4 text-4xl leading-[1.05] font-semibold text-balance text-maroon-800 sm:text-6xl">
            Celebrating Young India. Recognising Those Who Lead.
          </h2>
          <p className="font-hindi mt-4 text-xl text-maroon-700">सोच · वाणी · नेतृत्व — Think • Speak • Lead</p>
          <div className="mt-6 flex items-center gap-2" aria-hidden="true">
            <span className="h-px w-16 bg-gold-500" />
            <span className="h-2 w-2 rotate-45 bg-gold-500" />
            <span className="tricolor-bar h-1 w-24 rounded-full opacity-80" />
          </div>
        </Reveal>

        <Reveal delay={120} className="flex flex-col gap-6">
          <p className="text-base leading-relaxed text-ink-700 sm:text-lg">
            <strong className="text-maroon-800">PRIDE OF INDIA SAMMAN</strong> is a national youth
            recognition platform presented by{' '}
            <strong>Uttar Pradesh Chhatra Sansad</strong> in collaboration with{' '}
            <strong>Unicoach</strong> — created to recognise young changemakers who are making
            India proud across leadership, public speaking, social impact, education, innovation,
            culture, entrepreneurship and youth empowerment.
          </p>
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
            {[
              { en: 'THINK', hi: 'सोच', d: 'Ideas with depth and courage.' },
              { en: 'SPEAK', hi: 'वाणी', d: 'Voices that inspire a nation.' },
              { en: 'LEAD', hi: 'नेतृत्व', d: 'Action that builds the future.' },
            ].map((k) => (
              <div
                key={k.en}
                className="card-sheen rounded-2xl border border-gold-500/30 bg-white p-4 text-center shadow-[0_10px_35px_rgba(92,10,10,0.08)] transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(92,10,10,0.14)]"
              >
                <p className="text-sm font-extrabold tracking-[0.22em] text-maroon-800">{k.en}</p>
                <p className="font-hindi text-lg text-gold-600">{k.hi}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">{k.d}</p>
              </div>
            ))}
          </div>
          <a
            href="#categories"
            className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-maroon-800 px-6 py-3 text-sm font-extrabold tracking-widest text-maroon-800 uppercase transition hover:bg-maroon-800 hover:text-gold-300"
          >
            Explore 20 Categories
          </a>
        </Reveal>
      </div>
    </section>
  )
}

export function TrustStrip() {
  return (
    <section aria-label="Key facts" className="relative bg-maroon-950 py-12 sm:py-14">
      <div className="gold-hairline absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto grid max-w-5xl grid-cols-2 items-start gap-x-4 gap-y-10 px-4 text-center sm:px-6 lg:grid-cols-3 lg:px-4 [&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
        {TRUST_STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 90} className="flex flex-col items-center">
            <p className="font-display text-3xl leading-none font-semibold tracking-wide whitespace-nowrap text-gold-gradient lining-nums tabular-nums sm:text-5xl">
              {s.value}
              {s.sup && (
                <sup className="ml-[0.12em] align-super text-[0.62em] font-bold tracking-[0.08em] text-gold-300 [text-shadow:0_0_14px_rgba(212,175,55,0.55)]">
                  {s.sup}
                </sup>
              )}
              {s.suffix}
            </p>
            <p className="mx-auto mt-3 text-xs font-bold tracking-[0.12em] text-ivory-100/80 uppercase lg:text-[11px] lg:tracking-[0.04em] lg:whitespace-nowrap">
              {s.label}
            </p>
          </Reveal>
        ))}
      </div>
      <div className="gold-hairline absolute inset-x-0 bottom-0" aria-hidden="true" />
    </section>
  )
}
