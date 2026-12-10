import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, NavLink } from 'react-router-dom'
import { supabase } from './supabaseClient'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Home from './pages/Home'
import PostProduct from './pages/PostProduct'
import ProductDetail from './pages/ProductDetail'
import MyPosts from './pages/MyPosts'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  async function loadProfile(uid) {
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    setProfile(data || null)
  }

  useEffect(() => {
    if (session) loadProfile(session.user.id)
  }, [session])

  if (session === undefined) return <p className="center">Loading…</p>
  if (!session) return <Login />
  if (profile === undefined) return <p className="center">Loading…</p>
  if (!profile || !profile.name || !profile.phone)
    return <Profile user={session.user} profile={profile} onSaved={() => loadProfile(session.user.id)} />

  return (
    <>
      <header className="nav">
        <strong className="brand">Kerala Fresh</strong>
        <nav>
          <NavLink to="/">Browse</NavLink>
          <NavLink to="/post">Sell</NavLink>
          <NavLink to="/mine">My posts</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </header>
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post" element={<PostProduct user={session.user} profile={profile} />} />
          <Route path="/product/:id" element={<ProductDetail user={session.user} />} />
          <Route path="/mine" element={<MyPosts user={session.user} />} />
          <Route path="/profile" element={<Profile user={session.user} profile={profile} onSaved={() => loadProfile(session.user.id)} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  )
}
