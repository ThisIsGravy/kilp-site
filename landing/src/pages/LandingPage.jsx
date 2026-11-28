import { useEffect } from 'react'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Problem from '../components/Problem'
import HowItWorks from '../components/HowItWorks'
import Integration from '../components/Integration'
import Pricing from '../components/Pricing'
import SocialProof from '../components/SocialProof'
import EmailCapture from '../components/EmailCapture'
import Footer from '../components/Footer'

export default function LandingPage() {
  // Scroll-reveal for `.reveal` sections. Lives here (not in App) so it re-runs every
  // time the landing page mounts — e.g. after client-side navigation back to "/" —
  // and disconnects on unmount. Without it the sections would stay at opacity 0.
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.visible)')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <Integration />
        <Pricing />
        <SocialProof />
        <EmailCapture />
      </main>
      <Footer />
    </>
  )
}
