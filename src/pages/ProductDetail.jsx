import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { timeAgo, daysLeft } from '../categories'
import Chat from './Chat'

export default function ProductDetail({ user }) {
  const { id } = useParams()
  const [p, setP] = useState(null)
  const [buyers, setBuyers] = useState([])
  const [buyerId, setBuyerId] = useState(null)

  useEffect(() => {
    supabase.from('products').select('*, profiles(id, name, phone, upi_id)').eq('id', id).single()
      .then(({ data }) => setP(data))
  }, [id])

  const isSeller = p && p.seller_id === user.id

  // seller: list the buyers who messaged about this product
  useEffect(() => {
    if (!isSeller) return
    supabase.from('messages').select('sender_id, profiles:sender_id(name)').eq('product_id', id).neq('sender_id', user.id)
      .then(({ data }) => {
        const seen = {}
        ;(data || []).forEach((m) => (seen[m.sender_id] = m.profiles?.name || 'Buyer'))
        setBuyers(Object.entries(seen))
      })
  }, [isSeller, id, user.id])

  if (!p) return <p>Loading…</p>
  const otherId = isSeller ? buyerId : p.seller_id
  const expired = p.status !== 'active' || new Date(p.expires_at) < new Date()

  return (
    <div className="detail">
      <img src={p.image_url} alt={p.name} />
      <h2>{p.name}</h2>
      <p className="price">₹{p.price} / {p.unit}</p>
      <p>{p.quantity} {p.unit} available · {p.area}</p>
      <p className="muted">Posted {timeAgo(p.created_at)} · {expired ? 'No longer available' : `${daysLeft(p.expires_at)} days left`}</p>
      <p>Seller: <strong>{p.profiles?.name}</strong></p>
      <p className="rule">Pickup only. Come in your own vehicle and pay the exact posted price.</p>

      {p.profiles?.upi_id && !isSeller && (
        <p>Seller UPI (for advance or bulk booking): <strong>{p.profiles.upi_id}</strong></p>
      )}

      <h3>Messages</h3>
      {isSeller ? (
        buyers.length === 0 ? <p className="muted">No messages yet.</p> : (
          <div className="chips">
            {buyers.map(([bid, bname]) => (
              <button key={bid} className={bid === buyerId ? '' : 'ghost'} onClick={() => setBuyerId(bid)}>{bname}</button>
            ))}
          </div>
        )
      ) : null}
      {otherId && <Chat productId={id} me={user.id} otherId={otherId} isSeller={isSeller} />}
    </div>
  )
}
