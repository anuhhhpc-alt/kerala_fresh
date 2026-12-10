import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CATEGORIES, daysFor, addDays } from '../categories'

// shrink the photo in the browser so it uses little free storage (~200 KB)
function compress(file, maxSize = 1000) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Photo failed'))), 'image/jpeg', 0.7)
    }
    img.onerror = () => reject(new Error('Could not read photo'))
    img.src = URL.createObjectURL(file)
  })
}

export default function PostProduct({ user, profile }) {
  const [f, setF] = useState({
    name: '', category: 'veg', customDays: 5, price: '', unit: 'kg', quantity: '', area: profile.area || '',
  })
  const [photo, setPhoto] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const nav = useNavigate()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const needsDays = CATEGORIES.find((c) => c.id === f.category)?.days === null

  async function submit() {
    setBusy(true)
    setMsg('Uploading…')
    try {
      const blob = await compress(photo)
      const path = `${user.id}/${Date.now()}.jpg`
      const up = await supabase.storage.from('product-photos').upload(path, blob, { contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const { data: pub } = supabase.storage.from('product-photos').getPublicUrl(path)

      const { error } = await supabase.from('products').insert({
        seller_id: user.id,
        name: f.name,
        category: f.category,
        price: Number(f.price),
        unit: f.unit,
        quantity: Number(f.quantity),
        area: f.area,
        image_url: pub.publicUrl,
        expires_at: addDays(daysFor(f.category, f.customDays)),
      })
      if (error) throw error
      nav('/mine')
    } catch (e) {
      setMsg(e.message)
      setBusy(false)
    }
  }

  const ready = f.name && f.price && f.quantity && f.area && photo

  return (
    <div className="form">
      <h2>Sell a product</h2>
      <label>Product name<input value={f.name} onChange={set('name')} placeholder="e.g. Nendran banana" /></label>
      <label>Type
        <select value={f.category} onChange={set('category')}>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </label>
      {needsDays && <label>Show this post for how many days?<input type="number" min="1" value={f.customDays} onChange={set('customDays')} /></label>}
      <div className="row">
        <label>Price (₹)<input type="number" min="0" value={f.price} onChange={set('price')} /></label>
        <label>Per
          <select value={f.unit} onChange={set('unit')}>
            <option>kg</option><option>piece</option><option>bunch</option><option>dozen</option><option>litre</option>
          </select>
        </label>
        <label>Quantity<input type="number" min="0" value={f.quantity} onChange={set('quantity')} /></label>
      </div>
      <label>Area<input value={f.area} onChange={set('area')} /></label>
      <label>Photo (take it now with your camera)
        <input type="file" accept="image/*" capture="environment" onChange={(e) => setPhoto(e.target.files[0])} />
      </label>
      {photo && <img className="preview" src={URL.createObjectURL(photo)} alt="preview" />}
      <button onClick={submit} disabled={!ready || busy}>Post now</button>
      <p className="note">{msg}</p>
    </div>
  )
}
