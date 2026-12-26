import { useState } from 'react'
import { DESTINATIONS, VISA_LABEL, type Destination, type Stadium } from './data'
import { fmtDate, today } from './logic'
import { update, useData } from './store'
import { Art, CREDITS } from './art'
import { CHECKED, PRACTICAL } from './practical'
import { Icon, type IconName } from './icons'
import { Empty, Sheet, buzz, removeWithUndo, toast } from './ui'

const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
type Filter = 'tout' | 'foot' | 'tourisme' | 'carnet'
const FILTERS: [Filter, IconName, string][] = [['tout', 'globe', 'Tout'], ['foot', 'ball', 'Football'], ['tourisme', 'camera', 'Tourisme'], ['carnet', 'book', 'Mes stades']]

export function Explore({ open }: { open: (id: string) => void }) {
  const [filter, setFilter] = useState<Filter>('tout')
  const [q, setQ] = useState('')
  const list = DESTINATIONS.filter(
    (d) =>
      (filter !== 'foot' || d.stadiums.length > 0) &&
      (filter !== 'tourisme' || d.tags.includes('tourisme')) &&
      norm([d.city, d.country, ...d.stadiums.flatMap((s) => [s.name, s.club])].join(' ')).includes(norm(q)),
  )
  return (
    <>
      <label className="search">
        <Icon name="search" size={20} />
        <input type="search" placeholder="Ville, pays, club, stade" aria-label="Rechercher" value={q} onChange={(e) => { setQ(e.target.value); if (filter === 'carnet') setFilter('tout') }} />
      </label>
      <div className="cats">
        {FILTERS.map(([id, icon, label]) => <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); buzz(6) }}><Icon name={icon} />{label}</button>)}
      </div>
      {filter === 'carnet' ? <Passport /> : (
        <>
          {list.length === 0 && <Empty icon="🔭" title="Rien trouvé">Essaie un autre mot.</Empty>}
          <div className="grid" key={filter}>
            {list.map((d, i) => (
              <button key={d.id} className="listing" style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }} onClick={() => open(d.id)}>
                <span className="photo"><Art dest={d} /></span>
                <strong>{d.city}, {d.country}</strong>
                <span className="muted">{d.stadiums.length ? d.stadiums.map((s) => s.name).join(' · ') : d.activities.slice(0, 2).join(' · ')}</span>
                <span><strong>Vol A/R dès {PRACTICAL[d.id].flight.price} €</strong> depuis Paris</span>
                <span className={`badge ${d.visa.status}`}>{VISA_LABEL[d.visa.status]} · {d.visa.headline}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}

export function Fiche({ dest, back, plan }: { dest: Destination; back: () => void; plan: (id: string) => void }) {
  const flights = `https://www.google.com/travel/flights?q=${encodeURIComponent('Vols vers ' + dest.city)}&hl=fr`
  const hour = new Intl.DateTimeFormat('fr-FR', { timeZone: dest.tz, hour: '2-digit', minute: '2-digit' }).format(new Date())
  const p = PRACTICAL[dest.id]
  const [, midPrice] = p.hotels[1]
  const credit = CREDITS[dest.id]
  const search = (q: string) => `https://www.google.com/travel/hotels?q=${encodeURIComponent(q)}&hl=fr`
  return (
    <>
      <div className="hero">
        <Art dest={dest} />
        <button className="round" aria-label="Retour aux destinations" onClick={back}><Icon name="back" /></button>
      </div>
      <div className="detail">
        <section>
          <h1>{dest.city}</h1>
          <p className="muted">{dest.country} · il est {hour} · monnaie {dest.currency}</p>
        </section>

        <section>
          <h2>Ton idée de budget</h2>
          <div className="estimate">
            <strong className="big">{p.flight.price + midPrice * 3} €</strong>
            <span className="muted">vol aller-retour ({p.flight.price} €) et 3 nuits ({midPrice} € la nuit)</span>
          </div>
          <small>Sans les repas, transports et activités. Vol relevé sur Google Flights le {CHECKED} (Paris, 1 adulte, économique, {p.flight.dates}). Les prix changent chaque jour.</small>
          <a href={flights} target="_blank" rel="noreferrer">Voir les vols du jour</a>
        </section>

        <section>
          <h2>Ton arrivée</h2>
          <strong>{p.airport}</strong>
          <p>{p.advice}</p>
          <ul className="rides">{p.rides.map(([mode, price]) => <li key={mode}><span>{mode}</span><strong>{price}</strong></li>)}</ul>
          {p.rideSource && <p className="source"><a href={p.rideSource[1]} target="_blank" rel="noreferrer">Pour vérifier : {p.rideSource[0]}</a><small>Prix repérés par recherche web le {CHECKED}, souvent sur des sites non officiels : à confirmer avant de partir.</small></p>}
        </section>

        <section>
          <h2>Où dormir</h2>
          <ul className="rides">
            {p.hotels.map(([name, price, rating]) => (
              <li key={name}>
                <span><a href={search(`${name} ${dest.city}`)} target="_blank" rel="noreferrer">{name}</a><small>★ {String(rating).replace('.', ',')} · photos et réservation</small></span>
                <strong>{price} €</strong>
              </li>
            ))}
          </ul>
          <small>Prix d’une nuit affiché par Google Hôtels le {CHECKED} ({p.hotelNight}). Ce n’est pas un devis pour tes dates.</small>
        </section>

        <section>
          <h2>Visa et entrée</h2>
          <span className={`badge ${dest.visa.status}`}>{VISA_LABEL[dest.visa.status]}</span>
          <strong>{dest.visa.headline}</strong>
          <p>{dest.visa.detail}</p>
          {dest.visa.sources.map((s) => (
            <p key={s.url} className="source"><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a><small>{s.date}</small></p>
          ))}
          <small>Valable pour un passeport gabonais ordinaire avec un titre de séjour en France, en tourisme. Les règles changent : revérifie avant de payer quoi que ce soit.</small>
        </section>

        <section>
          <h2>À faire</h2>
          <ul className="todo">
            {dest.activities.map((a, i) => {
              const key = `${dest.id}-${i}`
              return (
                <li key={a}>
                  {CREDITS[key] ? <img src={`./photos/${key}.jpg`} alt="" loading="lazy" /> : <span className="nophoto"><Icon name="pin" size={28} /></span>}
                  <a href={`https://www.google.com/search?q=${encodeURIComponent(a + ' ' + dest.city)}&hl=fr`} target="_blank" rel="noreferrer">{a}</a>
                </li>
              )
            })}
          </ul>
        </section>

        {dest.stadiums.length > 0 && (
          <section>
            <h2>Football</h2>
            <ul className="list">{dest.stadiums.map((s) => <StadiumRow key={s.id} stadium={s} />)}</ul>
            <small>Calendrier et billets : uniquement sur les sites officiels des clubs, les dates et les prix changent.</small>
          </section>
        )}

        <section>
          <h2>Argent</h2>
          <p>Monnaie : {dest.currency}.{dest.currency === 'EUR' ? ' La même qu’en France.' : ' Relève le taux le jour même.'}</p>
          {dest.currency !== 'EUR' && <a href="https://www.xe.com/fr/currencyconverter/" target="_blank" rel="noreferrer">Convertisseur XE (site privé)</a>}
          {credit && <small>Photo : <a href={credit.page} target="_blank" rel="noreferrer">{credit.author}</a>, {credit.license}, Wikimedia Commons</small>}
        </section>
      </div>
      <div className="cta-bar">
        <div><strong>{dest.city}</strong><small>Itinéraire, budget, valise</small></div>
        <button className="btn primary" onClick={() => plan(dest.id)}>Préparer un voyage</button>
      </div>
    </>
  )
}
function StadiumRow({ stadium, city }: { stadium: Stadium; city?: string }) {
  const visit = useData().stadiums[stadium.id]
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(visit?.date ?? today())
  const [memory, setMemory] = useState(visit?.memory ?? '')
  return (
    <li className="card stadium">
      <div className="grow">
        <strong>{stadium.name}</strong>
        <small>{city ? city + ' · ' : ''}{stadium.club}</small>
        {visit && <small>Visité le {fmtDate(visit.date, { dateStyle: 'long' })}{visit.memory && ` : ${visit.memory}`}</small>}
        {stadium.url && <a href={stadium.url} target="_blank" rel="noreferrer">Site officiel ↗</a>}
      </div>
      <button className={visit ? 'seal got' : 'seal'} onClick={() => { setDate(visit?.date ?? today()); setMemory(visit?.memory ?? ''); setOpen(true) }}>
        {visit ? '⚽ Vu' : 'J’y étais'}
      </button>
      {open && (
        <Sheet title={stadium.name} onClose={() => setOpen(false)}>
          <form className="stack" onSubmit={(e) => {
            e.preventDefault()
            update((d) => ({ ...d, stadiums: { ...d.stadiums, [stadium.id]: { date, memory: memory.trim() } } }))
            buzz(40)
            toast('Tampon ajouté à ton carnet ⚽')
            setOpen(false)
          }}>
            <label>Date de la visite<input type="date" required max={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Ton souvenir<textarea rows={3} value={memory} onChange={(e) => setMemory(e.target.value)} placeholder="Match, ambiance, qui était là…" /></label>
            <button className="btn primary">Tamponner</button>
            {visit && <button type="button" className="link danger" onClick={() => {
              removeWithUndo('Tampon retiré', () => update((d) => { const s = { ...d.stadiums }; delete s[stadium.id]; return { ...d, stadiums: s } }))
              setOpen(false)
            }}>Retirer le tampon</button>}
          </form>
        </Sheet>
      )}
    </li>
  )
}

function Passport() {
  const visits = useData().stadiums
  const all = DESTINATIONS.flatMap((d) => d.stadiums.map((s) => ({ s, city: d.city })))
  const got = all.filter((x) => visits[x.s.id])
  return (
    <>
      <div className="card stack">
        <div className="big">{got.length} / {all.length}</div>
        <small>stades tamponnés</small>
        <div className="stamps">
          {all.map(({ s }, i) => (
            <span key={s.id} className={visits[s.id] ? 'mini got' : 'mini'} style={{ rotate: `${((i * 53) % 24) - 12}deg` }} title={s.name}>
              {visits[s.id] ? '⚽' : '·'}
            </span>
          ))}
        </div>
      </div>
      <ul className="list">{[...got, ...all.filter((x) => !visits[x.s.id])].map(({ s, city }) => <StadiumRow key={s.id} stadium={s} city={city} />)}</ul>
    </>
  )
}
