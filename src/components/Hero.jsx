import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, CalendarDays, MapPin, Sparkles } from 'lucide-react'

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 53) % 100}%`,
  size: 2 + ((i * 7) % 4),
  delay: (i * 0.9) % 7,
  duration: 7 + ((i * 13) % 6),
}))

function KashiSkyline() {
  // Stylised, replaceable: swap this SVG/CSS scene with a photo by setting
  // `heroImage` prop or placing /public/hero-kashi.jpg and adding it as bg.
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="kashi-sky animate-drift absolute inset-0 scale-105" />
      {/* sun glow */}
      <div className="absolute top-[30%] left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,220,130,0.9),rgba(255,170,60,0.25)_55%,transparent_70%)] blur-[2px]" />
      {/* ghats silhouette */}
      <svg
        className="absolute bottom-[16%] left-0 h-[26%] w-full text-maroon-950"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 150h60v-20h30v20h40V90h18v-14h10V60h8v16h10v14h18v60h52V70h24v-12h12V40h6v18h12v12h24v80h44V100h20V84h14V66h6v18h14v16h20v50h48V78h26v40h30V78h26v72h44V96h18v54h52V88h22v62h60v-30h28v30h40V120h90v30h120v-24h54v24h120v-18h60v18h130v70H0z" opacity="0.92" />
        {/* temple spires */}
        <path d="M210 90l14-40 14 40zM668 70l16-46 16 46zM1080 78l15-44 15 44z" />
      </svg>
      {/* ganga reflection */}
      <div className="ganga-shimmer absolute bottom-0 h-[18%] w-full">
        <div className="mx-auto h-full w-[70%] bg-[repeating-linear-gradient(90deg,rgba(255,225,150,0.25)_0_2px,transparent_2px_14px)] opacity-60" />
      </div>
      {/* diyas */}
      <div className="absolute bottom-[19%] flex w-full justify-around opacity-80">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="h-1.5 w-3 rounded-[50%] bg-amber-300 shadow-[0_0_14px_4px_rgba(255,190,80,0.7)]"
          />
        ))}
      </div>
    </div>
  )
}

export default function Hero() {
  const reduce = useReducedMotion()
  return (
    <section id="top" className="relative flex min-h-[100svh] items-end overflow-hidden bg-maroon-950 sm:items-center">
      <KashiSkyline />
      <div className="hero-vignette absolute inset-0" aria-hidden="true" />

      {/* gold particles */}
      {!reduce && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-gold-300"
              style={{
                left: p.left,
                bottom: '8%',
                width: p.size,
                height: p.size,
                boxShadow: '0 0 10px 2px rgba(212,175,55,.7)',
                animation: `float-particle ${p.duration}s ease-in infinite`,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-36 pb-24 sm:px-6 sm:pt-40 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex max-w-4xl flex-col items-center text-center"
        >
          <p className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-gold-500/40 bg-black/35 px-4 py-2 text-center text-[10px] font-bold tracking-[0.18em] text-gold-300 uppercase backdrop-blur sm:px-5 sm:text-[11px] sm:tracking-[0.3em]">
            <Sparkles className="h-3.5 w-3.5" />
            Uttar Pradesh Chhatra Sansad Presents
          </p>

          <h1 className="mt-6">
            <span className="font-display block text-5xl leading-tight font-bold tracking-[0.06em] text-gold-gradient drop-shadow-[0_4px_30px_rgba(0,0,0,0.6)] sm:text-7xl">
              ॥ PRIDE OF INDIA ॥
            </span>
            <span className="font-hindi mt-2 block text-3xl font-medium text-ivory-50 sm:text-5xl">
              सम्मान समारोह 2026
            </span>
          </h1>

          <p className="font-display mt-5 text-xl tracking-wide text-ivory-100 italic sm:text-2xl">
            Honouring Excellence, Celebrating the Future
          </p>
          <p className="font-hindi mt-2 text-lg text-gold-300 sm:text-xl">
            काशी की धरती से, देश के गौरव के नाम…
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-100/85 sm:text-base">
            A prestigious platform celebrating young Indians creating impact through leadership,
            public speaking, education, innovation, social service, culture, entrepreneurship
            and youth empowerment.
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <a
              href="#nominate"
              className="card-sheen group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-8 py-4 text-sm font-extrabold tracking-widest text-maroon-950 uppercase shadow-[0_12px_45px_rgba(212,175,55,0.45)] transition hover:-translate-y-0.5 sm:w-auto"
            >
              Nominate Now — नामांकन करें
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#nominee"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ivory-100/40 bg-white/5 px-8 py-4 text-sm font-bold tracking-widest text-ivory-50 uppercase backdrop-blur transition hover:border-gold-400 hover:text-gold-300 sm:w-auto"
            >
              View Nominees
            </a>
          </div>

          <div className="mt-8 flex flex-col items-center gap-3 text-[12px] font-semibold tracking-[0.18em] text-ivory-100/85 uppercase sm:flex-row sm:gap-5">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-gold-400" /> 2 November 2026
            </span>
            <span className="hidden h-4 w-px bg-gold-500/50 sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gold-400" /> Varanasi
            </span>
            <span className="hidden h-4 w-px bg-gold-500/50 sm:block" aria-hidden="true" />
            <span>Uttar Pradesh Chhatra Sansad × Unicoach</span>
          </div>
        </motion.div>
      </div>

      <div className="tricolor-bar absolute inset-x-0 bottom-0 z-10 h-1 opacity-90" aria-hidden="true" />
    </section>
  )
}
