"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { deleteCookie, getCookie } from "cookies-next"
import { Award, ChevronDown, Globe, Menu, X } from "lucide-react"
import { LanguageSelect } from "@/components/i18n"
import { apiUrl } from "@/lib/api-client"

const MAIN = [
  ["/destinations", "Destinations"],
  ["/tickets", "Book tickets"],
  ["/travel-services", "Travel services"],
  ["/safety", "Safety"],
  ["/chatbot", "Assistant"],
  ["/dashboard", "Dashboard"],
] as const

const MORE = [
  ["/crowd-analyzer", "Crowd levels"],
  ["/carbon-offset", "Carbon footprint"],
  ["/groups", "Group trips"],
  ["/split", "Split expenses"],
  ["/memories", "Memories"],
  ["/translate", "Translate chat"],
  ["/voice", "Voice guide"],
  ["/ar", "Monument camera"],
  ["/preferences", "Preferences"],
] as const

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(false)
  const [user, setUser] = useState<{ name: string; points: number } | null>(null)

  useEffect(() => {
    setOpen(false)
    setMore(false)
    let name = ""
    try {
      const stored = getCookie("travelPreferences") || localStorage.getItem("travelPreferences")
      name = stored ? JSON.parse(String(stored)).username || "" : ""
    } catch {
      name = ""
    }
    if (!name) return setUser(null)
    fetch(apiUrl(`users/${encodeURIComponent(name)}`))
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setUser({ name, points: data?.points || 0 }))
      .catch(() => setUser({ name, points: 0 }))
  }, [pathname])

  // The camera guide is full screen and has its own controls.
  if (pathname === "/ar-guide") {
    return (
      <Link href="/" className="fixed left-3 top-3 z-[60] rounded-full bg-black/60 px-3 py-1.5 text-sm text-white">
        ← SafarSaathi
      </Link>
    )
  }

  const logout = () => {
    localStorage.removeItem("travelPreferences")
    deleteCookie("travelPreferences", { path: "/" })
    setUser(null)
    setOpen(false)
    setMore(false)
    router.push("/")
  }

  const item = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={`block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
        pathname === href ? "bg-emerald-100 text-emerald-900" : "text-emerald-800 hover:bg-emerald-50"
      }`}
    >
      {label}
    </Link>
  )

  const logoutButton = user && (
    <button onClick={logout} className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50">
      Log out
    </button>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-14 items-center gap-3 px-4">
        <Link href="/" className="mr-auto flex items-center gap-2" translate="no">
          <Globe className="h-6 w-6 text-emerald-700" />
          <span className="font-semibold text-emerald-900">SafarSaathi</span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {MAIN.map(([href, label]) => item(href, label))}
          <div className="relative" onMouseLeave={() => setMore(false)}>
            <button
              onClick={() => setMore(!more)}
              aria-expanded={more}
              className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50"
            >
              More <ChevronDown className="h-4 w-4" />
            </button>
            {more && (
              <div className="absolute right-0 top-full w-52 rounded-lg border border-emerald-100 bg-white p-1 shadow-lg">
                {MORE.map(([href, label]) => item(href, label))}
                {logoutButton}
              </div>
            )}
          </div>
        </nav>

        {user && (
          <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 sm:flex">
            <Award className="h-3.5 w-3.5" />
            {user.points} <span>points</span>
          </span>
        )}
        <LanguageSelect />
        <button className="text-emerald-800 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t border-emerald-100 bg-white p-2 xl:hidden">
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">{[...MAIN, ...MORE].map(([href, label]) => item(href, label))}</div>
          {logoutButton}
        </nav>
      )}
    </header>
  )
}
