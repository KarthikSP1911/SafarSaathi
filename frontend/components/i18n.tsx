"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { LANGUAGES, STRINGS } from "@/lib/i18n/strings"

const ATTRIBUTES = ["placeholder", "title", "aria-label"]
const SKIP = '[translate="no"], script, style, textarea'

const LanguageContext = createContext({ language: "en", setLanguage: (_: string) => {} })
export const useLanguage = () => useContext(LanguageContext)

/** What each node said in English, and what we last wrote, so React updates are picked up again. */
const seen = new WeakMap<object, Map<string, { english: string; written: string }>>()

function translated(owner: object, key: string, current: string, column: number) {
  let entries = seen.get(owner)
  if (!entries) seen.set(owner, (entries = new Map()))
  const entry = entries.get(key)
  const english = entry && current === entry.written ? entry.english : current
  const text = english.trim().replace(/\s+/g, " ")
  const match = column < 0 ? undefined : STRINGS[text]?.[column]
  const written = match ? english.match(/^\s*/)![0] + match + english.match(/\s*$/)![0] : english
  entries.set(key, { english, written })
  return written
}

function apply(root: Node, column: number) {
  const element = root instanceof Element ? root : root.parentElement
  if (!element || element.closest(SKIP)) return

  if (root instanceof Text) {
    const next = translated(root, "text", root.data, column)
    if (next !== root.data) root.data = next
    return
  }
  // Comments and other nodes have no text of their own; walking their parent again would never end.
  if (!(root instanceof Element)) return
  for (const name of ATTRIBUTES) {
    const value = element.getAttribute(name)
    if (value) {
      const next = translated(element, name, value, column)
      if (next !== value) element.setAttribute(name, next)
    }
  }
  element.childNodes.forEach((child) => apply(child, column))
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState("en")

  useEffect(() => {
    const stored = localStorage.getItem("language")
    if (stored && LANGUAGES.some(([code]) => code === stored)) setLanguage(stored)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    // Column in STRINGS; -1 (English) puts the original text back.
    const column = LANGUAGES.findIndex(([code]) => code === language) - 1
    apply(document.body, column)
    if (column < 0) return
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === "childList") change.addedNodes.forEach((node) => apply(node, column))
        else apply(change.target, column)
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: ATTRIBUTES })
    return () => observer.disconnect()
  }, [language])

  const choose = (code: string) => {
    localStorage.setItem("language", code)
    setLanguage(code)
  }

  return <LanguageContext.Provider value={{ language, setLanguage: choose }}>{children}</LanguageContext.Provider>
}

export function LanguageSelect() {
  const { language, setLanguage } = useLanguage()
  return (
    <select
      value={language}
      onChange={(event) => setLanguage(event.target.value)}
      aria-label="Language"
      translate="no"
      className="rounded-md border border-emerald-200 bg-white px-2 py-1 text-sm text-emerald-900"
    >
      {LANGUAGES.map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  )
}
