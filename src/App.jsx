import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Footer from './components/Footer.jsx'
import FloatingCTA from './components/FloatingCTA.jsx'
import { About, TrustStrip } from './sections/About.jsx'
import AwardCategories from './sections/AwardCategories.jsx'
import FeaturedNominee from './sections/FeaturedNominee.jsx'
import NominationForm from './sections/NominationForm.jsx'
import { FinalCTA, ThinkSpeakLead, WhyNominate } from './sections/Closing.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-ivory-50">
      <a
        href="#nominate"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:rounded-full focus:bg-gold-500 focus:px-5 focus:py-2 focus:text-sm focus:font-bold focus:text-maroon-950"
      >
        Skip to nomination form
      </a>
      <Navbar />
      <main>
        <Hero />
        <About />
        <TrustStrip />
        <AwardCategories />
        <FeaturedNominee />
        <NominationForm />
        <WhyNominate />
        <ThinkSpeakLead />
        <FinalCTA />
      </main>
      <Footer />
      <FloatingCTA />
    </div>
  )
}
