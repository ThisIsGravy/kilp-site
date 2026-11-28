import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import SandboxOnboard from './pages/SandboxOnboard'
import SandboxDashboard from './pages/SandboxDashboard'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfUse from './pages/TermsOfUse'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/sandbox" element={<SandboxOnboard />} />
      <Route path="/sandbox/dashboard" element={<SandboxDashboard />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfUse />} />
    </Routes>
  )
}

export default App
