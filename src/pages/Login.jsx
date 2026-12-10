import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Login() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [message, setMessage] = useState('')

  async function sendCode() {
    setMessage('Sending code…')
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) return setMessage(error.message)
    setStep('code')
    setMessage('Code sent. Check your inbox and spam folder.')
  }

  async function verifyCode() {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' })
    if (error) setMessage(error.message)
  }

  return (
    <div className="login">
      <h1>Kerala Fresh</h1>
      <p>Buy fresh produce straight from homes near you. Sell what your garden gives.</p>
      {step === 'email' ? (
        <>
          <input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button onClick={sendCode} disabled={!email}>Send login code</button>
        </>
      ) : (
        <>
          <input placeholder="Code from your email" value={code} onChange={(e) => setCode(e.target.value)} />
          <button onClick={verifyCode} disabled={!code}>Log in</button>
        </>
      )}
      <p className="note">{message}</p>
    </div>
  )
}
