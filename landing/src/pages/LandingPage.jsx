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
