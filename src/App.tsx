import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CURRENCIES, DESTINATIONS, destById } from './data'
import { Explore, Fiche } from './Explore'
import { Friends } from './Friends'
import { daysBetween, expiryAlerts, fmtDate, newTrip, today } from './logic'
import { getData, hasSaveError, parseBackup, setData, update, useData, type Trip } from './store'
import { TripView, type TripTab } from './Trip'
import { Art, CREDITS } from './art'
import { PRACTICAL } from './practical'
import { Icon, type IconName } from './icons'
import { Empty, Sheet, Toaster, buzz, toast } from './ui'

type Screen = 'accueil' | 'voyage' | 'explorer' | 'amis'
const NAV: [Screen, IconName, string][] = [['accueil', 'home', 'Accueil'], ['voyage', 'ticket', 'Voyage'], ['explorer', 'search', 'Explorer'], ['amis', 'users', 'Amis']]

export function App() {
  const data = useData()
  const [screen, setScreen] = useState<Screen>('accueil')
  const [tripId, setTripId] = useState<string | null>(null)
  const [tab, setTab] = useState<TripTab>('jours')
  const [fiche, setFiche] = useState<string | null>(null)
  const [creating, setCreating] = useState<string | null>(null) // id de destination présélectionnée
  const [settings, setSettings] = useState(false)

  const sorted = [...data.trips].sort((a, b) => a.start.localeCompare(b.start))
  const next = sorted.find((t) => t.end >= today()) ?? sorted[sorted.length - 1]
  const trip = data.trips.find((t) => t.id === tripId) ?? next

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, fiche, tripId])

  const go = (s: Screen) => { setScreen(s); setFiche(null); buzz(6) }
  const openTrip = (id: string, t: TripTab = 'jours') => { setTripId(id); setTab(t); go('voyage') }

  return (
    <>
      <main key={screen + (fiche ?? '')} className={fiche ? 'screen fiche' : 'screen'}>
        {hasSaveError() && <div className="alert">Impossible d’enregistrer sur ce téléphone. Exporte tes données maintenant.</div>}
        {screen === 'accueil' && <Home explore={(id) => { setScreen('explorer'); setFiche(id); buzz(6) }} trips={sorted} next={next} openTrip={openTrip} create={() => setCreating('')} settings={() => setSettings(true)} />}
        {screen === 'voyage' && (trip ? (
          <>
            {sorted.length > 1 && (
              <select aria-label="Choisir un voyage" value={trip.id} onChange={(e) => setTripId(e.target.value)}>
                {sorted.map((t) => <option key={t.id} value={t.id}>{t.title} · {t.start ? fmtDate(t.start) : 'idée'}</option>)}
              </select>
            )}
            <TripView key={trip.id} trip={trip} tab={tab} setTab={setTab} onDeleted={() => { update((d) => ({ ...d, trips: d.trips.filter((t) => t.id !== trip.id) })); setTripId(null) }} />
          </>
        ) : (
          <Empty icon="🎫" title="Aucun voyage"><button className="btn primary" onClick={() => setCreating('')}>Créer mon premier voyage</button></Empty>
        ))}
        {screen === 'explorer' && (fiche ? <Fiche dest={destById(fiche)!} back={() => setFiche(null)} plan={(id) => setCreating(id)} /> : <Explore open={setFiche} />)}
        {screen === 'amis' && <Friends />}
      </main>

      {!fiche && <nav aria-label="Navigation">
        {NAV.slice(0, 2).map((n) => <NavButton key={n[0]} item={n} active={screen === n[0]} go={go} />)}
        <button className="fab" aria-label="Nouveau voyage" onClick={() => { setCreating(''); buzz() }}><Icon name="plus" size={26} /></button>
        {NAV.slice(2).map((n) => <NavButton key={n[0]} item={n} active={screen === n[0]} go={go} />)}
      </nav>}

      {creating !== null && <NewTrip destId={creating} onClose={() => setCreating(null)} onCreated={(id) => { setCreating(null); openTrip(id) }} />}
      {settings && <Settings onClose={() => setSettings(false)} />}
      <Toaster />
    </>
  )
}

function NavButton({ item: [id, icon, label], active, go }: { item: [Screen, IconName, string]; active: boolean; go: (s: Screen) => void }) {
  return (
    <button className="nav-btn" aria-current={active ? 'page' : undefined} onClick={() => go(id)}>
      <span><Icon name={icon} /></span>{label}
    </button>
  )
}

function Home({ trips, next, openTrip, create, settings, explore }: { trips: Trip[]; next?: Trip; openTrip: (id: string, t?: TripTab) => void; create: () => void; settings: () => void; explore: (id: string | null) => void }) {
  const data = useData()
  const alerts = expiryAlerts(data.passportExpiry, data.permitExpiry, trips)
  const upcoming = next && next.end >= today() ? next : undefined
  const dest = upcoming && destById(upcoming.destId)!
  const left = upcoming ? daysBetween(today(), upcoming.start) : 0
  const remaining = upcoming ? [...upcoming.docs, ...upcoming.bag].filter((i) => !i.done).length : 0
  const todays = upcoming?.days[today()] ?? []
  const others = trips.filter((t) => t.id !== upcoming?.id)
  const needsBackup = trips.length > 0 && (!data.lastExport || daysBetween(data.lastExport, today()) > 14)
  const rows: [string, typeof DESTINATIONS][] = [
    ['Les villes du football', DESTINATIONS.filter((d) => d.tags[0] === 'foot')],
    ['Envie d’évasion', DESTINATIONS.filter((d) => d.tags[0] === 'tourisme')],
  ]

  return (
    <>
      <div className="row between top">
        <button className="search" onClick={() => explore(null)}>
          <Icon name="search" size={20} />
          <span><strong>Où vas-tu ?</strong><small>{DESTINATIONS.length} destinations</small></span>
        </button>
        <button className="round" aria-label="Réglages et sauvegarde" onClick={settings}><Icon name="gear" /></button>
      </div>

      {alerts.map((a) => <button key={a} className="alert" onClick={settings}>{a}</button>)}

      {upcoming && dest ? (
        <>
          <h2>{left > 0 ? 'Ton prochain voyage' : 'En ce moment'}</h2>
          <button className="listing hero-card" onClick={() => openTrip(upcoming.id)}>
            <span className="photo">
              <Art dest={dest} />
              <span className="float-pill">{left > 0 ? `J-${left}` : `Jour ${1 - left}`}</span>
            </span>
            <strong>{upcoming.title}</strong>
            <span className="muted">{dest.city} · {fmtDate(upcoming.start)} au {fmtDate(upcoming.end)} · {remaining ? `${remaining} à cocher` : 'tout est prêt'}</span>
          </button>
          <div className="quick">
            <button onClick={() => openTrip(upcoming.id, 'budget')}><Icon name="wallet" />Dépense</button>
            <button onClick={() => openTrip(upcoming.id, 'valise')}><Icon name="bag" />Valise</button>
            <button onClick={() => openTrip(upcoming.id, 'idees')}><Icon name="pin" />Idées</button>
          </div>
          {left <= 0 && (
            <>
              <h2>Aujourd’hui</h2>
              {todays.length === 0 ? <p className="card">Rien de prévu. Profite !</p> : (
                <ul className="list">{todays.map((a) => <li key={a.id} className="card"><span className="time">{a.time || '•'}</span><strong>{a.title}</strong></li>)}</ul>
              )}
            </>
          )}
        </>
      ) : (
        <button className="start-card" onClick={create}>
          <strong>Ton prochain voyage commence ici</strong>
          <span>Créer un voyage</span>
        </button>
      )}

      {others.length > 0 && (
        <>
          <h2>Mes voyages et idées</h2>
          <ul className="list">
            {others.map((t) => (
              <li key={t.id}><button className="plain" onClick={() => openTrip(t.id)}>
                <Art dest={destById(t.destId)!} className="thumb" />
                <span className="grow"><strong>{t.title}</strong><small>{t.start ? `${fmtDate(t.start, { dateStyle: 'medium' })}${t.end < today() ? ' · terminé' : ''}` : 'Idée, sans dates'}</small></span>
              </button></li>
            ))}
          </ul>
        </>
      )}

      {rows.map(([title, list]) => (
        <div key={title} className="shelf">
          <h2>{title}</h2>
          <div className="carousel">
            {list.map((d) => (
              <button key={d.id} className="listing mini-card" onClick={() => explore(d.id)}>
                <span className="photo"><Art dest={d} /></span>
                <strong>{d.city}</strong>
                <span className="muted">Vol A/R dès {PRACTICAL[d.id].flight.price} €</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {needsBackup && <button className="alert soft" onClick={settings}>Pense à exporter une sauvegarde.</button>}
    </>
  )
}

function NewTrip({ destId, onClose, onCreated }: { destId: string; onClose: () => void; onCreated: (id: string) => void }) {
  const [dest, setDest] = useState(destId || DESTINATIONS[0].id)
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [budget, setBudget] = useState('')
  const [currency, setCurrency] = useState('EUR')
  const [dated, setDated] = useState(false)
  const d = destById(dest)!
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (dated && end < start) return toast('Le retour doit être après le départ')
    if (dated && daysBetween(start, end) > 365) return toast('Un an maximum par voyage')
    const trip = newTrip(dest, title.trim() || d.city, dated ? start : '', dated ? end : '', Number(budget) || 0, currency)
    update((x) => ({ ...x, trips: [...x.trips, trip] }))
    navigator.storage?.persist?.()
    buzz(30)
    onCreated(trip.id)
  }
  return (
    <Sheet title="Nouveau voyage" onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <label>Destination
          <select value={dest} onChange={(e) => setDest(e.target.value)}>
            {DESTINATIONS.map((x) => <option key={x.id} value={x.id}>{x.flag} {x.city}</option>)}
          </select>
        </label>
        <p className={`badge ${d.visa.status}`}>{d.visa.headline}</p>
        <label>Nom<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={d.city} /></label>
        <div className="chips">
          <button type="button" className="chip" aria-pressed={!dated} onClick={() => setDated(false)}>Juste une idée</button>
          <button type="button" className="chip" aria-pressed={dated} onClick={() => setDated(true)}>J’ai des dates</button>
        </div>
        {dated && <div className="row">
          <label className="grow">Départ<input type="date" required value={start} onChange={(e) => { setStart(e.target.value); if (!end || end < e.target.value) setEnd(e.target.value) }} /></label>
          <label className="grow">Retour<input type="date" required min={start} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        </div>}
        <div className="row">
          <label className="grow">Budget<input type="number" min="0" step="any" inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Facultatif" /></label>
          <label>Devise<select value={currency} onChange={(e) => setCurrency(e.target.value)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <button className="btn primary">C’est parti ✈️</button>
      </form>
    </Sheet>
  )
}

function Settings({ onClose }: { onClose: () => void }) {
  const data = useData()
  const file = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<ReturnType<typeof parseBackup> | null>(null)

  const exportData = () => {
    const out = { ...getData(), lastExport: today() }
    const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `escale-${today()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setData(out)
    toast('Sauvegarde exportée')
  }
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      setPending(parseBackup(await f.text()))
    } catch {
      toast('Ce fichier n’est pas une sauvegarde Escale.')
    }
  }

  return (
    <Sheet title="Réglages" onClose={onClose}>
      <div className="stack">
        <h3>Mes papiers</h3>
        <label>Passeport valable jusqu’au<input type="date" value={data.passportExpiry} onChange={(e) => update((d) => ({ ...d, passportExpiry: e.target.value }))} /></label>
        <label>Titre de séjour valable jusqu’au<input type="date" value={data.permitExpiry} onChange={(e) => update((d) => ({ ...d, permitExpiry: e.target.value }))} /></label>
        <h3>Sauvegarde</h3>
        <p>Tes données restent sur ce téléphone. {data.lastExport ? `Dernier export : ${fmtDate(data.lastExport, { dateStyle: 'long' })}.` : 'Jamais exportées.'}</p>
        <button className="btn primary" onClick={exportData}>Exporter</button>
        <button className="btn" onClick={() => file.current?.click()}>Importer</button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={pick} />
        <details>
          <summary>Crédits des photos (Wikimedia Commons)</summary>
          <ul className="credits">
            {Object.entries(CREDITS).map(([key, c]) => (
              <li key={key}><a href={c.page} target="_blank" rel="noreferrer">{c.author}</a>, {c.license}</li>
            ))}
          </ul>
        </details>
        {pending && (
          <div className="alert stack">
            <p>Remplacer tes données actuelles ({data.trips.length} voyage(s), {data.friends.length} ami(s)) par celles du fichier ({pending.trips.length} voyage(s), {pending.friends.length} ami(s)) ?</p>
            <button className="btn primary" onClick={() => {
              const before = getData()
              setData(pending)
              setPending(null)
              toast('Sauvegarde importée', () => setData(before))
              onClose()
            }}>Remplacer</button>
            <button className="btn" onClick={() => setPending(null)}>Garder mes données</button>
          </div>
        )}
      </div>
    </Sheet>
  )
}
