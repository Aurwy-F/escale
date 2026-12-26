import { ME, uid, type CheckItem, type Expense, type Trip } from './store'
import { destById } from './data'

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => isoDate(new Date())
const parse = (iso: string) => new Date(iso + 'T12:00:00')
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000)

export function tripDays(start: string, end: string): string[] {
  const out: string[] = []
  const d = parse(start)
  // Borne de sécurité : un voyage d'un an au maximum.
  while (isoDate(d) <= end && out.length < 366) {
    out.push(isoDate(d))
    d.setDate(d.getDate() + 1)
  }
  return out
}

/** Sans dates, les jours s’appellent J1, J2… */
export function dayKeys(t: Trip): string[] {
  if (t.start) return tripDays(t.start, t.end)
  const count = Math.max(1, ...Object.keys(t.days).map((k) => Number(k.slice(1)) || 0))
  return Array.from({ length: count }, (_, i) => `J${i + 1}`)
}
export const dayLabel = (key: string) => (key.startsWith('J') ? `Jour ${key.slice(1)}` : fmtDate(key))

/** Donne des dates à une idée de voyage sans perdre son programme. */
export function withDates(t: Trip, start: string, end: string): Trip {
  const dates = tripDays(start, end)
  const days: Trip['days'] = {}
  for (const key of dayKeys(t)) {
    const target = dates[Math.min(Number(key.slice(1)) - 1, dates.length - 1)]
    days[target] = [...(days[target] ?? []), ...(t.days[key] ?? [])]
  }
  return { ...t, start, end, days }
}

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  iso ? parse(iso).toLocaleDateString('fr-FR', opts) : ''

export function money(n: number, currency: string) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(n)
}

export const toBudget = (e: Expense) => e.amount * e.rate
export const myShare = (e: Expense) => (e.splitAmong.includes(ME) ? toBudget(e) / e.splitAmong.length : 0)

export function balances(t: Trip): Record<string, number> {
  const b: Record<string, number> = Object.fromEntries(t.people.map((p) => [p, 0]))
  for (const e of t.expenses) {
    if (!e.splitAmong.length) continue
    b[e.paidBy] = (b[e.paidBy] ?? 0) + toBudget(e)
    for (const p of e.splitAmong) b[p] = (b[p] ?? 0) - toBudget(e) / e.splitAmong.length
  }
  return b
}

/** Remboursements les plus simples pour remettre tout le monde à zéro. */
export function settlements(t: Trip): { from: string; to: string; amount: number }[] {
  const entries = Object.entries(balances(t)).map(([name, v]) => ({ name, v }))
  const debtors = entries.filter((x) => x.v < -0.005).sort((a, b) => a.v - b.v)
  const creditors = entries.filter((x) => x.v > 0.005).sort((a, b) => b.v - a.v)
  const out: { from: string; to: string; amount: number }[] = []
  let i = 0
  let j = 0
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(-debtors[i].v, creditors[j].v)
    out.push({ from: debtors[i].name, to: creditors[j].name, amount })
    debtors[i].v += amount
    creditors[j].v -= amount
    if (debtors[i].v > -0.005) i++
    if (creditors[j].v < 0.005) j++
  }
  return out
}

const items = (labels: string[]): CheckItem[] => labels.map((label) => ({ id: uid(), label, done: false }))

export function newTrip(destId: string, title: string, start: string, end: string, budget: number, currency: string): Trip {
  const d = destById(destId)!
  const docs = ['Passeport', 'Titre de séjour', 'Billets aller et retour', 'Justificatif d’hébergement', 'Assurance voyage', 'Carnet de vaccination']
  if (d.id === 'marseille') docs.splice(0, docs.length, 'Pièce d’identité', 'Titre de séjour', 'Billets aller et retour', 'Justificatif d’hébergement')
  else if (d.visa.status !== 'interieur' && d.visa.headline.startsWith('Pas de visa') === false) docs.push('Visa ou autorisation d’entrée')
  return {
    id: uid(), destId, title, start, end, budget, currency,
    people: [ME], days: {}, expenses: [], ideas: [],
    docs: items(docs),
    bag: items(['Vêtements', 'Trousse de toilette', 'Chargeur et batterie externe', 'Adaptateur de prise', 'Médicaments', 'Écouteurs']),
  }
}

/** Alertes sur les dates du passeport et du titre de séjour. */
export function expiryAlerts(passport: string, permit: string, trips: Trip[]): string[] {
  const now = today()
  const next = trips.filter((t) => t.end >= now).sort((a, b) => a.start.localeCompare(b.start))[0]
  const out: string[] = []
  for (const [name, date] of [['Ton passeport', passport], ['Ton titre de séjour', permit]] as const) {
    if (!date) continue
    if (date < now) out.push(`${name} a expiré le ${fmtDate(date, { dateStyle: 'long' })}.`)
    else if (next && date <= next.end) out.push(`${name} expire avant la fin de « ${next.title} ».`)
    else if (daysBetween(now, date) <= 180) out.push(`${name} expire dans ${daysBetween(now, date)} jours.`)
  }
  return out
}
