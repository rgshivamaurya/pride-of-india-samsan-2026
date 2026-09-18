import { BadgeCheck, MapPin, Mic2, Quote } from 'lucide-react'
import { Reveal } from '../components/ui.jsx'

/**
 * Featured nominee poster: public/nominees/om-tiwari.webp
 * (WebP, 1200px wide). If missing, a crafted placeholder renders.
 */
const POSTER_SRC = '/nominees/om-tiwari.webp'

function PosterFrame() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-3 rounded-[28px] border border-gold-500/40" aria-hidden="true" />
      <div className="absolute -inset-6 rounded-[34px] bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.28),transparent_65%)]" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-[24px] border-2 border-gold-500/70 bg-maroon-900 shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
        <img
          src={POSTER_SRC}
          alt="Pride of India — Om Tiwari, featured nominee poster"
          className="aspect-[3/4] w-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            const fb = e.currentTarget.parentElement?.querySelector('[data-poster-fallback]')
            if (fb) fb.style.display = 'flex'
          }}
        />
        {/* Fallback editorial poster — shown only if asset is missing */}
        <div
          data-poster-fallback
          style={{ display: 'none' }}
          className="aspect-[3/4] w-full flex-col items-center justify-center gap-4 bg-[linear-gradient(180deg,#3d0606,#5c0a0a_45%,#2a0404)] p-8 text-center"
        >
          <p className="text-[11px] font-bold tracking-[0.34em] text-gold-300 uppercase">Pride of India</p>
          <div className="grid h-36 w-36 place-items-center rounded-full border-2 border-gold-500/70 bg-maroon-950 font-display text-6xl text-gold-400">
            OT
          </div>
          <p className="font-display text-4xl font-semibold text-ivory-50">Om Tiwari</p>
          <p className="text-xs tracking-[0.22em] text-gold-300 uppercase">National Youth Icon · Voice of India</p>
          <p className="max-w-[26ch] text-xs leading-relaxed text-ivory-200/70">
            Official poster asset: place file at <code>public/nominees/om-tiwari.jpg</code>
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-5 pt-14 text-left">
          <p className="text-[10px] font-bold tracking-[0.3em] text-gold-300 uppercase">Esteemed Nominee · 2026</p>
          <p className="font-display text-3xl font-semibold text-white">Om Tiwari</p>
        </div>
      </div>
      <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-gold-500/50 bg-maroon-950 px-5 py-2 text-[11px] font-bold tracking-[0.22em] whitespace-nowrap text-gold-300 uppercase shadow-xl">
        <BadgeCheck className="h-4 w-4" /> Verified Nominee
      </div>
    </div>
  )
}

export default function FeaturedNominee() {
  return (
    <section id="nominee" className="relative overflow-hidden bg-maroon-950 py-20 sm:py-28">
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16),transparent_60%)]"
        aria-hidden="true"
      />
      <div className="gold-hairline absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Reveal>
          <PosterFrame />
        </Reveal>

        <Reveal delay={140} className="flex flex-col items-start gap-5 pt-4 lg:pt-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.28em] text-gold-300 uppercase">
            <Mic2 className="h-3.5 w-3.5" /> Featured Nominee
          </p>
          <h2 className="font-display text-4xl leading-tight font-semibold text-ivory-50 sm:text-5xl">
            Pride of India — <span className="text-gold-gradient">Our Esteemed Nominee</span>
          </h2>
          <div>
            <p className="font-display text-3xl font-semibold text-ivory-50">Om Tiwari</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm font-semibold tracking-wide text-ivory-100/90 sm:text-base">
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 shrink-0 text-gold-400" /> National Youth Icon (MYAS, Govt of India)
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 shrink-0 text-gold-400" /> International Speaker
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 shrink-0 text-gold-400" /> Founder — Voice of India
              </li>
            </ul>
          </div>
          <blockquote className="flex gap-3 rounded-2xl border border-gold-500/25 bg-white/[0.04] p-5 backdrop-blur">
            <Quote className="h-6 w-6 shrink-0 text-gold-400" />
            <div>
              <p className="font-display text-2xl text-ivory-50 italic">An inspiration for Young India.</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.2em] text-ivory-200/70 uppercase">
                <MapPin className="h-3.5 w-3.5" /> From the stage of Kashi, to the heart of the nation
              </p>
            </div>
          </blockquote>
          <div className="flex flex-wrap gap-3">
            <a
              href="#nominate"
              className="card-sheen rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-8 py-3.5 text-sm font-extrabold tracking-widest text-maroon-950 uppercase shadow-[0_12px_40px_rgba(212,175,55,0.4)] transition hover:-translate-y-0.5"
            >
              Support Om Tiwari
            </a>
            <a
              href="#nominate"
              className="rounded-full border border-ivory-100/30 px-8 py-3.5 text-sm font-bold tracking-widest text-ivory-50 uppercase transition hover:border-gold-400 hover:text-gold-300"
            >
              Nominate Yourself
            </a>
          </div>
          <p className="text-xs leading-relaxed text-ivory-200/60">
            Only the designations shared in the official brief are displayed here. No additional
            claims have been added.
          </p>
        </Reveal>
      </div>
      <div className="gold-hairline absolute inset-x-0 bottom-0" aria-hidden="true" />
    </section>
  )
}
