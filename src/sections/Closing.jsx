import { Award, BadgeIndianRupee, Network } from 'lucide-react'
import { Reveal, SectionHeading } from '../components/ui.jsx'

const CARDS = [
  {
    no: '01',
    icon: Award,
    title: 'National Recognition on the Stage of Kashi',
    hindi: 'काशी के मंच पर राष्ट्रीय सम्मान',
    text: 'Stand where tradition meets tomorrow — recognised before an audience that celebrates young India.',
  },
  {
    no: '02',
    icon: BadgeIndianRupee,
    title: 'Certificate + Trophy + Media Coverage',
    hindi: 'सम्मान • स्मृति • मीडिया',
    text: 'Take home a mark of honour, visibility for your work, and stories that carry your impact further.',
  },
  {
    no: '03',
    icon: Network,
    title: 'Network with Top Youth Icons & Leaders',
    hindi: 'देश के युवाओं से जुड़ाव',
    text: 'Meet changemakers, mentors and fellow nominees — relationships that outlast the ceremony night.',
  },
]

export function WhyNominate() {
  return (
    <section className="bg-ivory-100 py-20 sm:py-28" aria-labelledby="why-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why Nominate?"
          title="Recognition is more than a title."
          hindi="यह आपके सफ़र का मंच है"
          sub="It is a platform for your journey."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {CARDS.map((c, i) => {
            const Icon = c.icon
            return (
              <Reveal key={c.no} delay={i * 110}>
                <article className="card-sheen group h-full rounded-3xl border border-gold-500/25 bg-white p-8 shadow-[0_12px_40px_rgba(92,10,10,0.08)] transition hover:-translate-y-1.5 hover:shadow-[0_22px_60px_rgba(92,10,10,0.15)]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-13 w-13 place-items-center rounded-2xl bg-maroon-800 p-3 text-gold-400">
                      <Icon className="h-6 w-6" strokeWidth={1.7} />
                    </span>
                    <span className="font-display text-5xl font-semibold text-maroon-800/10">{c.no}</span>
                  </div>
                  <h3 id={i === 0 ? 'why-heading' : undefined} className="font-display mt-5 text-2xl leading-snug font-semibold text-maroon-900">
                    {c.title}
                  </h3>
                  <p className="font-hindi mt-1 text-lg text-gold-600">{c.hindi}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-500">{c.text}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="mt-10 text-center">
          <a
            href="#nominate"
            className="inline-flex items-center gap-2 rounded-full bg-maroon-800 px-8 py-4 text-sm font-extrabold tracking-widest text-gold-300 uppercase shadow-lg transition hover:-translate-y-0.5 hover:bg-maroon-700"
          >
            Start Your Nomination
          </a>
        </Reveal>
      </div>
    </section>
  )
}

export function ThinkSpeakLead() {
  return (
    <section className="relative overflow-hidden bg-maroon-950 py-20 text-center sm:py-28" aria-label="Think Speak Lead">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_50%_45%,rgba(212,175,55,0.18),transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal>
          <div className="tricolor-bar mx-auto h-1 w-28 rounded-full" aria-hidden="true" />
          <h2 className="font-display mt-8 text-6xl leading-[0.95] font-semibold sm:text-8xl">
            <span className="block text-ivory-50/95">THINK.</span>
            <span className="block text-gold-gradient">SPEAK.</span>
            <span className="block text-ivory-50/95">LEAD.</span>
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-ivory-100/85 sm:text-lg">
            Young India is not waiting for the future. <strong className="text-gold-300">Young India is building it.</strong>
          </p>
          <p className="font-hindi mt-3 text-xl text-gold-300/90">युवा भारत रुकता नहीं — बनाता है।</p>
        </Reveal>
      </div>
      <div className="gold-hairline absolute inset-x-0 bottom-0" aria-hidden="true" />
    </section>
  )
}

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-maroon-900 py-20 sm:py-28" aria-label="Final call to nominate">
      <div className="kashi-sky absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="hero-vignette absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <Reveal>
          <p className="text-[11px] font-bold tracking-[0.34em] text-gold-300 uppercase">2 November 2026 · Varanasi</p>
          <h2 className="font-hindi mt-4 text-5xl leading-tight font-bold text-ivory-50 sm:text-7xl">
            देश का गौरव, <span className="text-gold-gradient">काशी से!</span>
          </h2>
          <p className="font-hindi mt-3 text-2xl text-ivory-100">अपनी कहानी, देश के नाम।</p>
          <p className="font-display mt-2 text-xl text-ivory-100/80 italic">Your story. Your impact. Your moment.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#nominate"
              className="card-sheen inline-flex w-full items-center justify-center rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-10 py-4 text-sm font-extrabold tracking-widest text-maroon-950 uppercase shadow-[0_15px_50px_rgba(212,175,55,0.5)] transition hover:-translate-y-0.5 sm:w-auto"
            >
              Nominate Yourself Now
            </a>
            <a
              href="#categories"
              className="inline-flex w-full items-center justify-center rounded-full border border-ivory-100/40 px-10 py-4 text-sm font-bold tracking-widest text-ivory-50 uppercase backdrop-blur transition hover:border-gold-400 hover:text-gold-300 sm:w-auto"
            >
              View Categories
            </a>
          </div>
          <p className="mt-5 text-xs font-bold tracking-[0.22em] text-ivory-100/70 uppercase">
            Last Date: 15th October 2026
          </p>
        </Reveal>
      </div>
    </section>
  )
}
