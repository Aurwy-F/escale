import { useRef, useState, type FormEvent, type PointerEvent as PE } from 'react'
import { CURRENCIES, destById } from './data'
import { balances, dayKeys, dayLabel, daysBetween, fmtDate, money, myShare, settlements, toBudget, today, withDates } from './logic'
import { ME, uid, updateTrip, type Activity, type CheckItem, type Expense, type Trip } from './store'
import { Art } from './art'
import { Confetti, Empty, Sheet, buzz, removeWithUndo, toast } from './ui'

export type TripTab = 'jours' | 'budget' | 'valise' | 'idees'
const TABS: [TripTab, string][] = [['jours', 'Itinéraire'], ['budget', 'Budget'], ['valise', 'Valise'], ['idees', 'Idées']]

export function TripView({ trip, tab, setTab, onDeleted }: { trip: Trip; tab: TripTab; setTab: (t: TripTab) => void; onDeleted: () => void }) {
  const dest = destById(trip.destId)!
  const left = trip.start ? daysBetween(today(), trip.start) : 0
  const [dating, setDating] = useState(false)
  return (
    <>
      <header className="trip-head" key={trip.id}>
        <Art dest={dest} className="thumb" />
        <div className="grow">
          <h1>{trip.title}</h1>
          <p className="muted">{dest.city} · {trip.start ? `${fmtDate(trip.start)} au ${fmtDate(trip.end)}` : 'sans dates'}</p>
          {trip.start
            ? <span className="pill">{left > 0 ? `Départ dans ${left} j` : today() <= trip.end ? 'Tu y es !' : 'Voyage terminé'}</span>
            : <button className="pill" onClick={() => setDating(true)}>Idée de voyage · ajouter des dates</button>}
        </div>
      </header>

      {dating && <DatesSheet trip={trip} onClose={() => setDating(false)} />}

      <div className="segmented" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); buzz(6) }}>{label}</button>
        ))}
      </div>

      <div className="fade-in" key={tab}>
        {tab === 'jours' && <Days trip={trip} />}
        {tab === 'budget' && <Budget trip={trip} />}
        {tab === 'valise' && (
          <>
            <Checklist trip={trip} field="docs" title="Documents" />
            <Checklist trip={trip} field="bag" title="Valise" />
          </>
        )}
        {tab === 'idees' && <Ideas trip={trip} />}
      </div>
      <button className="link danger" onClick={() => removeWithUndo('Voyage supprimé', () => onDeleted())}>Supprimer ce voyage</button>
    </>
  )
}

/* ---------- Itinéraire ---------- */
function Days({ trip }: { trip: Trip }) {
  const days = dayKeys(trip)
  const [day, setDay] = useState(days.includes(today()) ? today() : days[0])
  const [edit, setEdit] = useState<Activity | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const current = days.includes(day) ? day : days[0]
  const acts = trip.days[current] ?? []

  const setActs = (next: Activity[]) => updateTrip(trip.id, (t) => ({ ...t, days: { ...t.days, [current]: next } }))
  const move = (id: string, to: number) => {
    const from = acts.findIndex((a) => a.id === id)
    if (from < 0 || to < 0 || to >= acts.length || to === from) return
    const next = [...acts]
    next.splice(to, 0, ...next.splice(from, 1))
    setActs(next)
    buzz(6)
  }
  const onMove = (e: PE) => {
    if (!dragging || !listRef.current) return
    const rows = [...listRef.current.children] as HTMLElement[]
    const over = rows.findIndex((r) => {
      const b = r.getBoundingClientRect()
      return e.clientY >= b.top && e.clientY <= b.bottom
    })
    if (over >= 0) move(dragging, over)
  }

  return (
    <>
      <div className="chips scroll">
        {days.map((d, i) => (
          <button key={d} className="day-chip" aria-pressed={d === current} onClick={() => setDay(d)}>
            {trip.start && <small>J{i + 1}</small>}
            {dayLabel(d)}
            {(trip.days[d]?.length ?? 0) > 0 && <span className="dot" />}
          </button>
        ))}
        {!trip.start && (
          <button className="day-chip" onClick={() => {
            const key = `J${days.length + 1}`
            updateTrip(trip.id, (t) => ({ ...t, days: { ...t.days, [key]: [] } }))
            setDay(key)
          }}>+ Jour</button>
        )}
      </div>

      {acts.length === 0 && <Empty icon="🗺️" title="Journée libre">Ajoute une première activité.</Empty>}
      <ol className="timeline" ref={listRef}>
        {acts.map((a, i) => (
          <li key={a.id} className={dragging === a.id ? 'card dragging' : 'card'}>
            <button className="grow plain" onClick={() => setEdit(a)}>
              <span className="time">{a.time || '•'}</span>
              <span><strong>{a.title}</strong>{a.note && <small>{a.note}</small>}</span>
            </button>
            <button
              className="handle"
              aria-label={`Déplacer ${a.title} (glisser, ou flèches haut et bas)`}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(a.id); buzz() }}
              onPointerMove={onMove}
              onPointerUp={() => setDragging(null)}
              onPointerCancel={() => setDragging(null)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp') { e.preventDefault(); move(a.id, i - 1) }
                if (e.key === 'ArrowDown') { e.preventDefault(); move(a.id, i + 1) }
              }}
            >⠿</button>
          </li>
        ))}
      </ol>
      <button className="btn" onClick={() => setEdit({ id: '', time: '', title: '', note: '' })}>+ Ajouter une activité</button>
      {edit && <ActivitySheet trip={trip} day={current} days={days} activity={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

function ActivitySheet({ trip, day, days, activity, onClose }: { trip: Trip; day: string; days: string[]; activity: Activity; onClose: () => void }) {
  const [a, setA] = useState(activity)
  const [target, setTarget] = useState(day)
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!a.title.trim()) return
    updateTrip(trip.id, (t) => {
      const item = { ...a, id: a.id || uid() }
      const next = { ...t.days }
      const from = next[day] ?? []
      if (a.id && target === day) next[day] = from.map((x) => (x.id === a.id ? item : x))
      else {
        next[day] = from.filter((x) => x.id !== a.id)
        next[target] = [...(next[target] ?? []), item].sort((x, y) => (x.time && y.time ? x.time.localeCompare(y.time) : 0))
      }
      return { ...t, days: next }
    })
    buzz()
    onClose()
  }
  return (
    <Sheet title={a.id ? 'Modifier' : 'Nouvelle activité'} onClose={onClose}>
      <form onSubmit={save} className="stack">
        <label>Quoi ?<input required value={a.title} onChange={(e) => setA({ ...a, title: e.target.value })} /></label>
        <div className="row">
          <label className="grow">Heure<input type="time" value={a.time} onChange={(e) => setA({ ...a, time: e.target.value })} /></label>
          <label className="grow">Jour
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              {days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
            </select>
          </label>
        </div>
        <label>Note<textarea rows={2} value={a.note} onChange={(e) => setA({ ...a, note: e.target.value })} /></label>
        <button className="btn primary">Enregistrer</button>
        {a.id && (
          <button type="button" className="link danger" onClick={() => {
            removeWithUndo('Activité supprimée', () => updateTrip(trip.id, (t) => ({ ...t, days: { ...t.days, [day]: (t.days[day] ?? []).filter((x) => x.id !== a.id) } })))
            onClose()
          }}>Supprimer l’activité</button>
        )}
      </form>
    </Sheet>
  )
}

function DatesSheet({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  return (
    <Sheet title="Quand pars-tu ?" onClose={onClose}>
      <form className="stack" onSubmit={(e) => {
        e.preventDefault()
        if (end < start) return toast('Le retour doit être après le départ')
        if (daysBetween(start, end) > 365) return toast('Un an maximum par voyage')
        updateTrip(trip.id, (t) => withDates(t, start, end))
        onClose()
      }}>
        <label>Départ<input type="date" required value={start} onChange={(e) => { setStart(e.target.value); if (!end || end < e.target.value) setEnd(e.target.value) }} /></label>
        <label>Retour<input type="date" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <button className="btn primary">Enregistrer</button>
      </form>
    </Sheet>
  )
}

/* ---------- Budget et partage ---------- */
const CATEGORIES: [string, string][] = [['🍽️', 'Repas'], ['🚆', 'Transport'], ['🛏️', 'Logement'], ['🎟️', 'Activités'], ['⚽', 'Match'], ['🛍️', 'Achats'], ['✨', 'Autre']]

function Budget({ trip }: { trip: Trip }) {
  const [edit, setEdit] = useState<Expense | 'new' | null>(null)
  const [name, setName] = useState('')
  const spent = trip.expenses.reduce((s, e) => s + myShare(e), 0)
  const ratio = trip.budget > 0 ? spent / trip.budget : 0
  const debts = settlements(trip)
  const fmt = (n: number) => money(n, trip.currency)

  const addPerson = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n || trip.people.some((p) => p.toLowerCase() === n.toLowerCase())) return
    updateTrip(trip.id, (t) => ({ ...t, people: [...t.people, n] }))
    setName('')
  }
  const removePerson = (p: string) => {
    if (trip.expenses.some((e) => e.paidBy === p || e.splitAmong.includes(p))) return toast(`${p} apparaît dans des dépenses : impossible de retirer.`)
    removeWithUndo(`${p} retiré`, () => updateTrip(trip.id, (t) => ({ ...t, people: t.people.filter((x) => x !== p) })))
  }
  const share = async () => {
    const text = [`Comptes « ${trip.title} »`, ...debts.map((d) => `${d.from} doit ${fmt(d.amount)} à ${d.to}`)].join('\n')
    try {
      if (navigator.share) await navigator.share({ text })
      else { await navigator.clipboard.writeText(text); toast('Récapitulatif copié') }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') toast('Partage impossible sur ce navigateur')
    }
  }

  return (
    <>
      <div className="card gauge-card">
        <small>Ma part dépensée</small>
        <div className="big">{fmt(spent)}</div>
        {trip.budget > 0 ? (
          <>
            <div className="gauge"><div className={ratio > 1 ? 'fill over' : 'fill'} style={{ width: `${Math.min(100, ratio * 100)}%` }} /></div>
            <small>{ratio > 1 ? `Dépassement de ${fmt(spent - trip.budget)}` : `Reste ${fmt(trip.budget - spent)} sur ${fmt(trip.budget)}`}</small>
          </>
        ) : <small>Aucun budget fixé.</small>}
        <label className="inline">Budget ({trip.currency})
          <input type="number" min="0" step="any" inputMode="decimal" value={trip.budget || ''} onChange={(e) => updateTrip(trip.id, (t) => ({ ...t, budget: Number(e.target.value) || 0 }))} />
        </label>
      </div>

      <button className="btn primary" onClick={() => setEdit('new')}>+ Ajouter une dépense</button>

      {trip.expenses.length === 0 && <Empty icon="💸" title="Aucune dépense">Les prix, c’est toi qui les saisis.</Empty>}
      <ul className="list">
        {[...trip.expenses].reverse().map((e) => (
          <li key={e.id} className="card pop">
            <button className="grow plain" onClick={() => setEdit(e)}>
              <span className="emoji">{CATEGORIES.find((c) => c[1] === e.category)?.[0] ?? '✨'}</span>
              <span className="grow"><strong>{e.label || e.category}</strong><small>{fmtDate(e.date)} · payé par {e.paidBy} · pour {e.splitAmong.length}</small></span>
              <span className="amount">{money(e.amount, e.currency)}{e.currency !== trip.currency && <small>≈ {fmt(toBudget(e))}</small>}</span>
            </button>
          </li>
        ))}
      </ul>

      <h2>Partage</h2>
      <div className="card stack">
        <div className="chips">
          {trip.people.map((p) => (
            <span key={p} className="chip">{p}{p !== ME && <button aria-label={`Retirer ${p}`} onClick={() => removePerson(p)}>✕</button>}</span>
          ))}
        </div>
        <form onSubmit={addPerson} className="row">
          <input className="grow" placeholder="Ajouter un compagnon" aria-label="Prénom du compagnon" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn small">Ajouter</button>
        </form>
        {trip.people.length > 1 && (
          <>
            {Object.entries(balances(trip)).map(([p, v]) => (
              <div key={p} className="row between"><span>{p}</span><strong className={v < -0.005 ? 'neg' : 'pos'}>{v > 0.005 ? '+' : ''}{fmt(Math.abs(v) < 0.005 ? 0 : v)}</strong></div>
            ))}
            {debts.length === 0 ? <small>Tout le monde est quitte ✨</small> : (
              <>
                {debts.map((d) => <div key={d.from + d.to} className="debt">{d.from} → {d.to} : <strong>{fmt(d.amount)}</strong></div>)}
                <button className="btn small" onClick={share}>Envoyer le récapitulatif</button>
              </>
            )}
          </>
        )}
      </div>
      {edit && <ExpenseSheet trip={trip} expense={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </>
  )
}

function ExpenseSheet({ trip, expense, onClose }: { trip: Trip; expense: Expense | null; onClose: () => void }) {
  const dest = destById(trip.destId)!
  const last = trip.expenses[trip.expenses.length - 1]
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [currency, setCurrency] = useState(expense?.currency ?? last?.currency ?? trip.currency)
  const known = [...trip.expenses].reverse().find((e) => e.currency === currency)
  const [rate, setRate] = useState(expense ? String(expense.rate) : '')
  const [rateDate, setRateDate] = useState(expense?.rateDate ?? '')
  const [category, setCategory] = useState(expense?.category ?? 'Repas')
  const [label, setLabel] = useState(expense?.label ?? '')
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? ME)
  const [split, setSplit] = useState(expense?.splitAmong ?? trip.people)
  const [date, setDate] = useState(expense?.date ?? today())
  const foreign = currency !== trip.currency
  // Reprend le dernier taux que tu as saisi pour cette devise, avec sa date d'origine.
  const effRate = rate || (known ? String(known.rate) : '')
  const effRateDate = rate ? rateDate || today() : known?.rateDate ?? today()

  const save = (e: FormEvent) => {
    e.preventDefault()
    const value = Number(amount)
    const r = foreign ? Number(effRate) : 1
    if (!(value > 0)) return toast('Saisis un montant supérieur à zéro')
    if (!(r > 0)) return toast('Saisis ton taux de change')
    if (!split.length) return toast('Choisis au moins une personne')
    const item: Expense = { id: expense?.id ?? uid(), label: label.trim(), category, amount: value, currency, rate: r, rateDate: foreign ? effRateDate : '', paidBy, splitAmong: split, date }
    updateTrip(trip.id, (t) => ({ ...t, expenses: expense ? t.expenses.map((x) => (x.id === item.id ? item : x)) : [...t.expenses, item] }))
    buzz(25)
    toast(expense ? 'Dépense modifiée' : 'Dépense ajoutée 💸')
    onClose()
  }

  return (
    <Sheet title={expense ? 'Modifier la dépense' : 'Nouvelle dépense'} onClose={onClose}>
      <form onSubmit={save} className="stack" noValidate>
        <div className="row">
          <input className="grow amount-input" type="number" step="any" min="0" inputMode="decimal" placeholder="0" aria-label="Montant" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} />
          <select aria-label="Devise" value={currency} onChange={(e) => { setCurrency(e.target.value); setRate(''); setRateDate('') }}>
            {[...new Set([trip.currency, dest.currency, ...CURRENCIES])].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {foreign && (
          <div className="row">
            <label className="grow">1 {currency} = ? {trip.currency}
              <input type="number" step="any" min="0" inputMode="decimal" value={effRate} onChange={(e) => { setRate(e.target.value); setRateDate(today()) }} />
            </label>
            <label>Taux du<input type="date" value={effRateDate} onChange={(e) => { setRate(effRate); setRateDate(e.target.value) }} /></label>
          </div>
        )}
        <div className="chips">
          {CATEGORIES.map(([icon, c]) => <button type="button" key={c} className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{icon} {c}</button>)}
        </div>
        <button className="btn primary">Valider</button>
        <label>Libellé<input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Facultatif" /></label>
        <div className="row">
          <label className="grow">Payé par<select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>{trip.people.map((p) => <option key={p}>{p}</option>)}</select></label>
          <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        </div>
        {trip.people.length > 1 && (
          <fieldset className="chips">
            <legend>Partagée entre</legend>
            {trip.people.map((p) => (
              <button type="button" key={p} className="chip" aria-pressed={split.includes(p)} onClick={() => setSplit(split.includes(p) ? split.filter((x) => x !== p) : [...split, p])}>{p}</button>
            ))}
          </fieldset>
        )}
        {expense && (
          <button type="button" className="link danger" onClick={() => {
            removeWithUndo('Dépense supprimée', () => updateTrip(trip.id, (t) => ({ ...t, expenses: t.expenses.filter((x) => x.id !== expense.id) })))
            onClose()
          }}>Supprimer la dépense</button>
        )}
      </form>
    </Sheet>
  )
}

/* ---------- Valise et documents ---------- */
function Checklist({ trip, field, title }: { trip: Trip; field: 'docs' | 'bag'; title: string }) {
  const items = trip[field]
  const [label, setLabel] = useState('')
  const [party, setParty] = useState(0)
  const done = items.filter((i) => i.done).length
  const set = (next: CheckItem[]) => updateTrip(trip.id, (t) => ({ ...t, [field]: next }))

  const toggle = (id: string) => {
    const next = items.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
    set(next)
    const nowDone = next.find((i) => i.id === id)!.done
    buzz(nowDone ? 30 : 8)
    if (nowDone && next.every((i) => i.done)) {
      setParty(Date.now())
      setTimeout(() => setParty(0), 2200)
      toast(field === 'bag' ? 'Valise bouclée 🧳' : 'Documents au complet 🛂')
    }
  }

  return (
    <section>
      {party > 0 && <Confetti key={party} />}
      <div className="row between">
        <h2>{title}</h2>
        <span className={party ? 'count suitcase' : 'count'}>{field === 'bag' ? '🧳' : '🛂'} {done}/{items.length}</span>
      </div>
      <ul className="list">
        {items.map((i) => (
          <li key={i.id} className={i.done ? 'card check done' : 'card check'}>
            <button className="grow plain" role="checkbox" aria-checked={i.done} onClick={() => toggle(i.id)}>
              <span className="box">{i.done ? '✓' : ''}</span>
              <span className="grow">{i.label}</span>
              {i.done && <span className="stamp" aria-hidden="true">OK</span>}
            </button>
            <button className="icon-btn" aria-label={`Supprimer ${i.label}`} onClick={() => removeWithUndo('Élément supprimé', () => set(items.filter((x) => x.id !== i.id)))}>✕</button>
          </li>
        ))}
      </ul>
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (label.trim()) { set([...items, { id: uid(), label: label.trim(), done: false }]); setLabel('') } }}>
        <input className="grow" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ajouter un élément" aria-label={`Ajouter à : ${title}`} />
        <button className="btn small">Ajouter</button>
      </form>
    </section>
  )
}

/* ---------- Idées de lieux ---------- */
function Ideas({ trip }: { trip: Trip }) {
  const dest = destById(trip.destId)!
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const add = (t: string, n = '') => {
    updateTrip(trip.id, (x) => ({ ...x, ideas: [...x.ideas, { id: uid(), title: t, note: n, done: false }] }))
    buzz()
  }
  const suggestions = dest.activities.filter((a) => !trip.ideas.some((i) => i.title === a))
  return (
    <>
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { add(title.trim(), note.trim()); setTitle(''); setNote('') } }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Un lieu à ne pas rater" aria-label="Nom du lieu" />
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (facultatif)" aria-label="Note" />
        <button className="btn small">Garder l’idée</button>
      </form>
      <ul className="list">
        {trip.ideas.map((i) => (
          <li key={i.id} className={i.done ? 'card pop check done' : 'card pop check'}>
            <button className="grow plain" role="checkbox" aria-checked={i.done} onClick={() => { updateTrip(trip.id, (x) => ({ ...x, ideas: x.ideas.map((y) => (y.id === i.id ? { ...y, done: !y.done } : y)) })); buzz() }}>
              <span className="box">{i.done ? '✓' : ''}</span>
              <span className="grow"><strong>{i.title}</strong>{i.note && <small>{i.note}</small>}</span>
            </button>
            <button className="icon-btn" aria-label={`Supprimer ${i.title}`} onClick={() => removeWithUndo('Idée supprimée', () => updateTrip(trip.id, (x) => ({ ...x, ideas: x.ideas.filter((y) => y.id !== i.id) })))}>✕</button>
          </li>
        ))}
      </ul>
      {suggestions.length > 0 && (
        <>
          <h2>Suggestions à {dest.city}</h2>
          <div className="chips">{suggestions.map((s) => <button key={s} className="chip" onClick={() => add(s)}>+ {s}</button>)}</div>
        </>
      )}
    </>
  )
}
