import { useSyncExternalStore } from 'react'

export type Activity = { id: string; time: string; title: string; note: string }
export type Expense = {
  id: string
  label: string
  category: string
  amount: number
  currency: string
  /** 1 unité de `currency` = `rate` unités de la devise du budget, saisi par l'utilisateur. */
  rate: number
  rateDate: string
  paidBy: string
  splitAmong: string[]
  date: string
}
export type CheckItem = { id: string; label: string; done: boolean }
export type Idea = { id: string; title: string; note: string; done: boolean }
export type Trip = {
  id: string
  destId: string
  title: string
  start: string
  end: string
  budget: number
  currency: string
  people: string[]
  days: Record<string, Activity[]>
  expenses: Expense[]
  docs: CheckItem[]
  bag: CheckItem[]
  ideas: Idea[]
}
export type Friend = { id: string; name: string; city: string; tz: string; note: string }
export type Visit = { date: string; memory: string }
export type Data = {
  version: 1
  trips: Trip[]
  friends: Friend[]
  stadiums: Record<string, Visit>
  passportExpiry: string
  permitExpiry: string
  lastExport: string
}

export const ME = 'Moi'
const KEY = 'escale-data'
const empty: Data = { version: 1, trips: [], friends: [], stadiums: {}, passportExpiry: '', permitExpiry: '', lastExport: '' }

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown, keys: string[]) => Array.isArray(v) && v.every((x) => isObj(x) && keys.every((k) => k in x))

/** Vérifie la forme d'une sauvegarde avant de l'accepter. */
export function parseBackup(text: string): Data {
  const d: unknown = JSON.parse(text)
  const ok =
    isObj(d) &&
    d.version === 1 &&
    isObj(d.stadiums) &&
    list(d.friends, ['id', 'name', 'tz']) &&
    list(d.trips, ['id', 'destId', 'title', 'start', 'end']) &&
    (d.trips as Record<string, unknown>[]).every(
      (t) =>
        isObj(t.days) &&
        Object.values(t.days).every((a) => list(a, ['id', 'title'])) &&
        Array.isArray(t.people) &&
        list(t.expenses, ['id', 'amount', 'rate', 'splitAmong']) &&
        list(t.docs, ['id', 'label']) &&
        list(t.bag, ['id', 'label']) &&
        list(t.ideas, ['id', 'title']),
    )
  if (!ok) throw new Error('Ce fichier n’est pas une sauvegarde Escale.')
  return { ...empty, ...(d as unknown as Data) }
}

function load(): Data {
  const raw = localStorage.getItem(KEY)
  if (!raw) return empty
  try {
    return parseBackup(raw)
  } catch {
    // On garde une copie au lieu d'écraser des données illisibles.
    localStorage.setItem(KEY + '-illisible', raw)
    return empty
  }
}

let data = load()
let saveError = false
const listeners = new Set<() => void>()

export function setData(next: Data) {
  data = next
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
    saveError = false
  } catch {
    saveError = true
  }
  listeners.forEach((l) => l())
}
export const update = (fn: (d: Data) => Data) => setData(fn(data))
export const getData = () => data
export const hasSaveError = () => saveError

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useData = () => useSyncExternalStore(subscribe, getData)

export const updateTrip = (id: string, fn: (t: Trip) => Trip) =>
  update((d) => ({ ...d, trips: d.trips.map((t) => (t.id === id ? fn(t) : t)) }))
