export default function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-lg overflow-hidden bg-[#09101E]">
              <img
                src="/kilp-mark.svg"
                alt="Kilp logo"
                className="w-full h-full object-cover scale-[1.38]"
                width="28"
                height="28"
              />
            </div>
            <span className="text-sm font-display font-bold tracking-tight text-text-secondary">KILP</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-text-tertiary">
            <a href="/privacy" className="hover:text-text-secondary transition-colors">Privacy Policy</a>
            <a href="/terms" className="hover:text-text-secondary transition-colors">Terms of Use</a>
            <span>&copy; 2026 Kilp O&Uuml;, Tallinn, Estonia. Patent pending. Confidential.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
