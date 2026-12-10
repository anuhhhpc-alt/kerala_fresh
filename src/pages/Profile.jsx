import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function Profile({ user, profile, onSaved }) {
  const [name, setName] = useState(profile?.name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [area, setArea] = useState(profile?.area || '')
  const [upi, setUpi] = useState(profile?.upi_id || '')
  const [msg, setMsg] = useState('')
  const nav = useNavigate()

  async function save() {
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, name, phone, area, upi_id: upi })
    if (error) return setMsg(error.message)
    await onSaved()
    nav('/')
  }

  return (
    <div className="form">
      <h2>Your profile</h2>
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Mobile number<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" /></label>
      <label>Your area (town / panchayat)<input value={area} onChange={(e) => setArea(e.target.value)} /></label>
      <label>UPI ID (optional, for advance payment)<input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="name@upi" /></label>
      <button onClick={save} disabled={!name || !phone || !area}>Save profile</button>
      <button className="ghost" onClick={() => supabase.auth.signOut()}>Log out</button>
      <p className="note">{msg}</p>
    </div>
  )
}
