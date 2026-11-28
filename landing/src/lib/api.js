// Base URL of the Kilp backend, set at build time via VITE_API_BASE
// (e.g. https://api.kilp.eu). A missing value never fails the build.
//
// - `vite dev`: an empty base is fine — vite.config.js proxies /api to localhost:8000.
// - Production build without VITE_API_BASE: there is no backend on this origin (the
//   static host rewrites every path to index.html), so API_BASE is null and callers
//   must show a fallback instead of fetching a relative URL.
const configured = (import.meta.env.VITE_API_BASE || '').trim().replace(/\/+$/, '')

export const API_BASE = configured || (import.meta.env.DEV ? '' : null)

/** Absolute (or dev-proxied) URL for an API path, or null when no backend is configured. */
export function apiUrl(path) {
  return API_BASE === null ? null : `${API_BASE}${path}`
}

export const SALES_EMAIL = 'sales@kilp.eu'
export const SUPPORT_EMAIL = 'support@kilp.eu'
