"use client"

import { useState } from "react"
import Link from "next/link"
import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DestinationGrid } from "@/components/destination-grid"
import { CATEGORIES, DESTINATIONS } from "@/lib/data/destinations"

export default function DestinationsPage() {
  const [category, setCategory] = useState<string>("All")
  const shown = DESTINATIONS.filter(
    (destination) => category === "All" || destination.category === category || destination.city === category,
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-emerald-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-emerald-700" />
            <span className="font-semibold text-emerald-900">SafarSaathi</span>
          </Link>
          <Link href="/dashboard" className="text-emerald-800 hover:text-emerald-600 text-sm font-medium">
            Dashboard
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-stone-800 mb-2">Explore India</h1>
        <p className="text-stone-600 mb-6">Forts, temples, mountains and coastlines. Pick a place and plan your visit.</p>
        <div className="flex flex-wrap gap-2 mb-8">
          {["All", "Bengaluru", ...CATEGORIES].map((name) => (
            <Button
              key={name}
              size="sm"
              variant="outline"
              onClick={() => setCategory(name)}
              aria-pressed={category === name}
              className={`rounded-full border-emerald-300 ${
                category === name ? "bg-emerald-700 text-white hover:bg-emerald-800 hover:text-white" : "text-emerald-800"
              }`}
            >
              {name}
            </Button>
          ))}
        </div>
        <DestinationGrid destinations={shown} />
      </main>
    </div>
  )
}
