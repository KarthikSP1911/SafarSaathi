"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Globe } from "lucide-react"

const LINKS = [
  ["/destinations", "Destinations"],
  ["/tickets", "Book tickets"],
  ["/safety", "Safety"],
  ["/chatbot", "Assistant"],
] as const

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname === "/ar-guide") return null

  return (
    <footer className="border-t border-emerald-200 bg-white py-6">
      <div className="container mx-auto flex flex-col items-center gap-3 px-4 text-sm text-stone-600 md:flex-row md:justify-between">
        <span className="flex items-center gap-2 font-semibold text-stone-800" translate="no">
          <Globe className="h-5 w-5 text-emerald-700" /> SafarSaathi
        </span>
        <nav className="flex flex-wrap justify-center gap-4">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-emerald-700">
              {label}
            </Link>
          ))}
        </nav>
        <span translate="no">© {new Date().getFullYear()} SafarSaathi</span>
      </div>
    </footer>
  )
}
