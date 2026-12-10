import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CATEGORIES, timeAgo, daysLeft } from '../categories'

export default function Home() {
  const [items, setItems] = useState(null)
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')

  useEffect(() => {
    supabase
      .from('products')
      .select('*, profiles(name)')
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .then(({ data }) => setItems(data || []))
  }, [])

  const shown = (items || []).filter(
    (p) =>
      (cat === 'all' || p.category === cat) &&
      (p.name + ' ' + p.area).toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <div className="filters">
        <input placeholder="Search product or area" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All types</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </div>
      {items === null && <p>Loading…</p>}
      {items && shown.length === 0 && <p>No fresh posts yet. Be the first to sell something from your garden.</p>}
      <div className="grid">
        {shown.map((p) => (
          <Link to={`/product/${p.id}`} key={p.id} className="card">
            <img src={p.image_url} alt={p.name} />
            <div className="card-body">
              <h3>{p.name}</h3>
              <p className="price">₹{p.price} / {p.unit}</p>
              <p>{p.quantity} {p.unit} available · {p.area}</p>
              <p className="muted">By {p.profiles?.name} · {timeAgo(p.created_at)} · {daysLeft(p.expires_at)} days left</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
