import { ArrowUpRight, Instagram, Youtube, Mail, MapPin, Phone, Globe } from 'lucide-react'

export default function Footer() {
  return (
    <>
    <footer id="contact" className="bg-[#1d0303] pt-16 pb-28 text-ivory-100 sm:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo.webp"
                alt="Pride of India Samman 2026 logo"
                className="h-11 w-11 rounded-full border border-gold-500/60 object-cover"
                width="44"
                height="44"
                loading="lazy"
              />
              <div className="leading-tight">
                <p className="text-[11px] font-bold tracking-[0.28em] text-gold-300 uppercase">Pride of India</p>
                <p className="font-display text-xl font-semibold text-ivory-50">सम्मान समारोह 2026</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory-200/75">
              A national youth recognition platform presented by{' '}
              <strong className="text-ivory-50">Uttar Pradesh Chhatra Sansad</strong> in collaboration
              with <strong className="text-ivory-50">Unicoach</strong> — part of the Delhi Chhatra
              Sansad ecosystem.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-gold-300 uppercase">
              <Globe className="h-3.5 w-3.5" /> prideofindia.delhichhatrasansad.com
            </p>
          </div>

          <nav aria-label="Contact">
            <h3 className="text-xs font-extrabold tracking-[0.28em] text-gold-300 uppercase">Contact</h3>
            <p className="mt-4 text-[11px] font-bold tracking-[0.24em] text-gold-300 uppercase">
              Communication Team
            </p>
            <ul className="mt-3 flex flex-col gap-4 text-sm">
              {[
                { name: 'Jivisha', role: 'Disciplinary Committee', display: '821 977 7802', tel: 'tel:+918219777802' },
                { name: 'Aditi', role: 'Media Head, Delhi', display: '92771 18171', tel: 'tel:+919277118171' },
              ].map((c) => (
                <li key={c.tel}>
                  <a href={c.tel} className="flex items-start gap-2.5 transition hover:text-gold-300">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                    <span>
                      <span className="block font-bold text-ivory-50">
                        {c.name} <span className="font-semibold text-ivory-200/70">· {c.role}</span>
                      </span>
                      <span className="tracking-wider">{c.display}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Leadership contact">
            <h3 className="text-xs font-extrabold tracking-[0.28em] text-gold-300 uppercase">Leadership</h3>
            <ul className="mt-4 flex flex-col gap-4 text-sm">
              {[
                { name: 'Vishal Mishra', role: 'President', display: '62879 04596', tel: 'tel:+916287904596' },
                { name: 'Praveen Rawat', role: 'Vice President', display: '95802 68094', tel: 'tel:+919580268094' },
              ].map((c) => (
                <li key={c.tel}>
                  <a href={c.tel} className="flex items-start gap-2.5 transition hover:text-gold-300">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                    <span>
                      <span className="block font-bold text-ivory-50">
                        {c.name} <span className="font-semibold text-ivory-200/70">· {c.role}</span>
                      </span>
                      <span className="tracking-wider">{c.display}</span>
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="mailto:chhatrasansaduttarpradesh@gmail.com"
                  className="flex items-start gap-2.5 break-all transition hover:text-gold-300"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" /> chhatrasansaduttarpradesh@gmail.com
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5 text-ivory-200/85">
                <MapPin className="h-4 w-4 text-gold-500" /> Varanasi, Uttar Pradesh
              </li>
            </ul>
            <div className="mt-5 flex gap-3">
              {[
                { icon: Instagram, label: 'Instagram — Uttar Pradesh Chhatra Sansad', href: 'https://www.instagram.com/uttarpradeshchhatrasansad?stkn=MXhwa2xrc2FobjBtaA==', external: true },
                { icon: Youtube, label: 'YouTube — Uttar Pradesh Chhatra Sansad', href: 'https://www.youtube.com/@uttarpradeshchhatrasansad', external: true },
                { icon: Mail, label: 'Email — chhatrasansaduttarpradesh@gmail.com', href: 'mailto:chhatrasansaduttarpradesh@gmail.com', external: false },
              ].map(({ icon: Icon, label, href, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  title={label}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="grid h-10 w-10 place-items-center rounded-full border border-ivory-100/20 transition hover:border-gold-400 hover:text-gold-300"
                >
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                </a>
              ))}
            </div>
          </nav>
        </div>

        <div className="gold-hairline my-8 opacity-60" aria-hidden="true" />
        <div className="flex flex-col items-center justify-between gap-3 text-center text-xs text-ivory-200/60 sm:flex-row sm:text-left">
          <p>© 2026 Pride of India Samman · Uttar Pradesh Chhatra Sansad × Unicoach. All rights reserved.</p>
          <p className="font-hindi text-sm text-gold-300/80">काशी से, देश के नाम।</p>
        </div>

      </div>
    </footer>

    <div className="flex justify-center bg-black px-4 py-3">
      <span className="credit-frame">
        <a
          href="https://nextbizdigital.com"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-pill credit-pill-sm card-sheen group text-[11px] font-semibold"
          aria-label="Built, boosted, and branded by NextBiz Digital — visit nextbizdigital.com"
        >
          <span className="text-[#6b8db5]">Built,</span>
          <span className="font-bold text-green-400">boosted,</span>
          <span className="text-slate-200">and branded by</span>
          <span className="font-extrabold text-orange-400">NextBiz Digital.</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-orange-400 transition-transform duration-300 group-hover:translate-x-0.5" />
        </a>
      </span>
    </div>
    </>
  )
}
