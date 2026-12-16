"use client"

import { useState } from "react"
import Link from "next/link"
import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DestinationGrid } from "@/components/destination-grid"
import { PassportSummary } from "@/components/passport"
import { CATEGORIES, DESTINATIONS } from "@/lib/data/destinations"

export default function DestinationsPage() {
  const [category, setCategory] = useState<string>("All")
  const shown = DESTINATIONS.filter(
    (destination) => category === "All" || destination.category === category || destination.city === category,
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-emerald-50">

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-stone-800 mb-2">Explore India</h1>
        <p className="text-stone-600 mb-6">Forts, temples, mountains and coastlines. Pick a place and plan your visit.</p>
        <PassportSummary />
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
