"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Calendar, Check, Landmark, Share2, Stamp, MapPin, Mountain, Castle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Destination } from "@/lib/data/destinations"
import { PHOTOS } from "@/lib/data/photos"
import { usePassport } from "@/components/passport"

const STYLES = {
  Heritage: { icon: Landmark, banner: "from-emerald-600 to-emerald-800" },
  Spiritual: { icon: Sparkles, banner: "from-lime-600 to-green-800" },
  Palaces: { icon: Castle, banner: "from-teal-600 to-emerald-800" },
  Nature: { icon: Mountain, banner: "from-green-500 to-teal-800" },
} as const

export function DestinationGrid({ destinations }: { destinations: readonly Destination[] }) {
  const router = useRouter()
  const { visited, toggle } = usePassport()
  const [copied, setCopied] = useState("")

  const share = async (destination: Destination) => {
    const text = `${destination.name}, ${destination.state}: ${destination.description} Best time: ${destination.bestTime}.`
    const url = `${location.origin}/destinations`
    try {
      if (navigator.share) return await navigator.share({ title: destination.name, text, url })
      await navigator.clipboard.writeText(`${text} ${url}`)
      setCopied(destination.name)
    } catch {
      // The visitor closed the share sheet, or the browser blocked the clipboard.
    }
  }

  // The tickets page picks this up and fills its search box.
  const book = (name: string) => {
    sessionStorage.setItem("recommendedPlace", name)
    router.push("/tickets")
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {destinations.map((destination) => {
        const { icon: Icon, banner } = STYLES[destination.category]
        const photo = PHOTOS[destination.name]
        return (
          <Card key={destination.name} className="overflow-hidden border-emerald-200 flex flex-col hover:shadow-md">
            <div className={`relative h-48 bg-gradient-to-br ${banner} flex items-center justify-center`}>
              <Icon className="h-14 w-14 text-white/80" />
              {photo && (
                <img src={photo.url} alt={destination.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              )}
              {photo && (
                <a
                  href={photo.page}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute top-2 right-2 max-w-[90%] truncate rounded bg-black/55 px-1.5 py-0.5 text-[10px] text-white"
                >
                  Photo: {photo.credit}
                </a>
              )}
              <span className="absolute bottom-3 left-3 bg-white/90 rounded-full px-2 py-1 text-xs font-medium text-emerald-800">
                {destination.category}
              </span>
            </div>
            <CardContent className="p-4 flex flex-col flex-grow">
              <h3 className="font-semibold text-lg text-stone-800">{destination.name}</h3>
              <p className="text-sm text-stone-500 flex items-center gap-1 mb-2">
                <MapPin className="h-3 w-3" /> {destination.state}
              </p>
              <p className="text-sm text-stone-600 mb-3 flex-grow">{destination.description}</p>
              <p className="text-xs text-emerald-800 flex items-center gap-1 mb-3">
                <Calendar className="h-3 w-3" /> Best time: {destination.bestTime}
              </p>
              <Button
                size="sm"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white"
                onClick={() => book(destination.name)}
              >
                Plan a visit
              </Button>
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  aria-pressed={visited.includes(destination.name)}
                  className={`flex-1 border-emerald-200 ${
                    visited.includes(destination.name) ? "bg-emerald-100 text-emerald-900" : "text-emerald-800"
                  }`}
                  onClick={() => toggle(destination.name)}
                >
                  {visited.includes(destination.name) ? <Check className="h-4 w-4 mr-1" /> : <Stamp className="h-4 w-4 mr-1" />}
                  <span>{visited.includes(destination.name) ? "Stamped" : "I have been here"}</span>
                </Button>
                <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800" onClick={() => share(destination)}>
                  <Share2 className="h-4 w-4 mr-1" />
                  <span>{copied === destination.name ? "Copied" : "Share"}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
