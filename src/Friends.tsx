import { useEffect, useState, type FormEvent } from 'react'
import { DESTINATIONS } from './data'
import { uid, update, useData, type Friend } from './store'
import { Empty, Sheet, buzz, removeWithUndo } from './ui'

const ZONES: string[] = Intl.supportedValuesOf('timeZone')

function clock(tz: string, now: Date) {
  const time = new Intl.DateTimeFormat('fr-FR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now)
  const day = new Intl.DateTimeFormat('fr-FR', { timeZone: tz, weekday: 'long' }).format(now)
  return { time, day, hour: Number(time.slice(0, 2)) }
}

export function Friends() {
  const { friends } = useData()
  const [now, setNow] = useState(new Date())
  const [edit, setEdit] = useState<Friend | null>(null)
  useEffect(() => {
    const h = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(h)
  }, [])
  return (
    <>
      <h1>Amis</h1>
      {friends.length === 0 && <Empty icon="🕰️" title="Personne pour l’instant">Ajoute un ami à l’étranger pour voir son heure.</Empty>}
      <ul className="list">
        {friends.map((f) => {
          const c = clock(f.tz, now)
          const awake = c.hour >= 8 && c.hour < 22
          return (
            <li key={f.id} className={awake ? 'card friend' : 'card friend night'}>
              <button className="grow plain" onClick={() => setEdit(f)}>
                <span className="grow">
                  <strong>{f.name}</strong>
                  <small>{f.city} · {c.day}</small>
                  <small>{awake ? '☀️ Tu peux appeler' : '🌙 Heure de dodo'}{f.note && ` · ${f.note}`}</small>
                </span>
                <span className="flap" aria-label={c.time}>
                  {c.time.split('').map((ch, i) => <b key={i + ch} aria-hidden="true" className={ch === ':' ? 'sep' : ''}>{ch}</b>)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <button className="btn primary" onClick={() => setEdit({ id: '', name: '', city: '', tz: 'Africa/Libreville', note: '' })}>+ Ajouter un ami</button>
      {edit && <FriendSheet friend={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

function FriendSheet({ friend, onClose }: { friend: Friend; onClose: () => void }) {
  const [f, setF] = useState(friend)
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!f.name.trim() || !f.city.trim()) return
    const item = { ...f, id: f.id || uid() }
    update((d) => ({ ...d, friends: f.id ? d.friends.map((x) => (x.id === f.id ? item : x)) : [...d.friends, item] }))
    buzz()
    onClose()
  }
  const setCity = (city: string) => {
    const known = DESTINATIONS.find((d) => d.city.toLowerCase() === city.trim().toLowerCase())
    setF((x) => ({ ...x, city, tz: known?.tz ?? x.tz }))
  }
  return (
    <Sheet title={f.id ? 'Modifier' : 'Nouvel ami'} onClose={onClose}>
      <form className="stack" onSubmit={save}>
        <label>Prénom<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label>Ville<input required list="cities" value={f.city} onChange={(e) => setCity(e.target.value)} /></label>
        <datalist id="cities">{DESTINATIONS.map((d) => <option key={d.id} value={d.city} />)}</datalist>
        <label>Fuseau horaire (vérifie-le pour une ville hors liste)
          <select value={f.tz} onChange={(e) => setF({ ...f, tz: e.target.value })}>
            {[...new Set([f.tz, 'Africa/Libreville', ...ZONES])].map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
          </select>
        </label>
        <label>Note<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <button className="btn primary">Enregistrer</button>
        {f.id && <button type="button" className="link danger" onClick={() => {
          removeWithUndo('Ami supprimé', () => update((d) => ({ ...d, friends: d.friends.filter((x) => x.id !== f.id) })))
          onClose()
        }}>Supprimer</button>}
      </form>
    </Sheet>
  )
}
