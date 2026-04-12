import { useState } from 'react'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl overflow-hidden bg-[#09101E]">
              <img
                src="/kilp-mark.svg"
                alt="Kilp logo"
                className="w-full h-full object-cover scale-[1.38]"
                width="36"
                height="36"
              />
            </div>
            <span className="text-xl font-display font-bold tracking-tight text-text-primary">
              KILP
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 font-sans text-sm tracking-wide">
            <a href="#problem" className="text-text-muted hover:text-text-primary transition-colors cursor-pointer">
              The Problem
            </a>
            <a href="#how-it-works" className="text-text-muted hover:text-text-primary transition-colors cursor-pointer">
              How It Works
            </a>
            <a href="#pricing" className="text-text-muted hover:text-text-primary transition-colors cursor-pointer">
              Pricing
            </a>
          </div>

          <a
            href="/sandbox"
            className="hidden md:inline-flex bg-white text-black px-5 py-2 rounded-lg font-semibold text-sm transition-colors hover:bg-white/90 cursor-pointer"
          >
            Get Early Access
          </a>

          <button
            className="md:hidden text-text-muted p-2 cursor-pointer"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 space-y-3 font-sans text-sm">
            <a href="#problem" className="block text-text-muted hover:text-text-primary" onClick={() => setMenuOpen(false)}>The Problem</a>
            <a href="#how-it-works" className="block text-text-muted hover:text-text-primary" onClick={() => setMenuOpen(false)}>How It Works</a>
            <a href="#pricing" className="block text-text-muted hover:text-text-primary" onClick={() => setMenuOpen(false)}>Pricing</a>
            <a
              href="/sandbox"
              className="block bg-white text-black px-4 py-2 rounded-lg font-semibold text-center cursor-pointer"
              onClick={() => setMenuOpen(false)}
            >
              Get Early Access
            </a>
          </div>
        )}
      </div>
    </nav>
  )
}
