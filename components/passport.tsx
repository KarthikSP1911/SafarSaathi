"use client"

import { useEffect, useState } from "react"
import { Stamp } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { DESTINATIONS } from "@/lib/data/destinations"

const KEY = "passport"
const CHANGED = "passport-changed"
const RANKS = [
  [15, "Bharat Yatri"],
  [8, "Seasoned Traveller"],
  [3, "Explorer"],
  [0, "First Steps"],
] as const

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]")
  } catch {
    return []
  }
}

/** Places the visitor says they have been to. Kept in this browser only. */
export function usePassport() {
  const [visited, setVisited] = useState<string[]>([])

  useEffect(() => {
    const sync = () => setVisited(read())
    sync()
    window.addEventListener(CHANGED, sync)
    return () => window.removeEventListener(CHANGED, sync)
  }, [])

  const toggle = (name: string) => {
    const now = read()
    localStorage.setItem(KEY, JSON.stringify(now.includes(name) ? now.filter((n) => n !== name) : [...now, name]))
    window.dispatchEvent(new Event(CHANGED))
  }

  return { visited, toggle }
}

export function PassportSummary() {
  const { visited } = usePassport()
  const stamped = DESTINATIONS.filter((destination) => visited.includes(destination.name))
  const states = new Set(stamped.map((destination) => destination.state)).size
  const rank = RANKS.find(([needed]) => stamped.length >= needed)![1]

  return (
    <section className="mb-8 rounded-xl border border-emerald-200 bg-white p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold text-emerald-900">
          <Stamp className="h-5 w-5 text-emerald-700" /> <span>Your travel passport</span>
        </h2>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-900">{rank}</span>
      </div>
      <Progress value={(stamped.length / DESTINATIONS.length) * 100} className="h-2" />
      <p className="mt-2 text-sm text-stone-600">
        <strong>{stamped.length}</strong> <span>places stamped</span> · <strong>{states}</strong> <span>states explored</span>
      </p>
    </section>
  )
}
