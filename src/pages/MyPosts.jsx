import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { daysFor, addDays, daysLeft } from '../categories'

export default function MyPosts({ user }) {
  const [items, setItems] = useState(null)

  const load = () =>
    supabase.from('products').select('*').eq('seller_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => setItems(data || []))

  useEffect(() => { load() }, [])

  const markSold = async (p) => { await supabase.from('products').update({ status: 'sold' }).eq('id', p.id); load() }
  const renew = async (p) => {
    await supabase.from('products')
      .update({ status: 'active', expires_at: addDays(daysFor(p.category, 5)) }).eq('id', p.id)
    load()
  }
  const remove = async (p) => {
    if (!confirm('Delete this post?')) return
    const path = p.image_url.split('/product-photos/')[1]
    if (path) await supabase.storage.from('product-photos').remove([path])
    await supabase.from('products').delete().eq('id', p.id)
    load()
  }

  if (!items) return <p>Loading…</p>
  if (items.length === 0) return <p>You have no posts yet. Tap Sell to add one.</p>

  return (
    <div className="grid">
      {items.map((p) => {
        const live = p.status === 'active' && new Date(p.expires_at) > new Date()
        return (
          <div className="card" key={p.id}>
            <img src={p.image_url} alt={p.name} />
            <div className="card-body">
              <h3>{p.name}</h3>
              <p>₹{p.price} / {p.unit} · {p.quantity} {p.unit}</p>
              <p className="muted">{live ? `Live, ${daysLeft(p.expires_at)} days left` : p.status === 'sold' ? 'Sold out' : 'Expired'}</p>
              <div className="chips">
                <Link to={`/product/${p.id}`}><button className="ghost small">Messages</button></Link>
                {live && <button className="small" onClick={() => markSold(p)}>Mark sold</button>}
                {!live && <button className="small" onClick={() => renew(p)}>Renew</button>}
                <button className="ghost small" onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
