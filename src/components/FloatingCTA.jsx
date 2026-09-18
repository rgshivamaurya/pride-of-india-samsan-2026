import { Trophy } from 'lucide-react'
import { useScrolled } from '../hooks/hooks.js'

export default function FloatingCTA() {
  const scrolled = useScrolled(480)
  return (
    <a
      href="#nominate"
      aria-label="Nominate now — jump to nomination form"
      className={`fixed inset-x-4 bottom-4 z-40 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-4 text-sm font-extrabold tracking-widest text-maroon-950 uppercase shadow-[0_18px_50px_rgba(0,0,0,0.45)] transition-all duration-500 sm:hidden ${
        scrolled ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0'
      }`}
    >
      <Trophy className="h-4 w-4" /> Nominate Now
    </a>
  )
}
