import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'

const QUICK = [
  'Is it still available?',
  'What time can I come?',
  "I'm on the way",
  'I need a large quantity. Can I book in advance?',
]

export default function Chat({ productId, me, otherId, isSeller }) {
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const end = useRef(null)

  async function load() {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('product_id', productId)
      .or(`and(sender_id.eq.${me},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${me})`)
      .order('created_at')
    setMsgs(data || [])
  }

  useEffect(() => {
    load()
    const ch = supabase
      .channel(`chat-${productId}-${otherId}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `product_id=eq.${productId}` },
        load)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [productId, otherId])

  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [msgs])

  async function send(body) {
    if (!body.trim()) return
    setText('')
    await supabase.from('messages').insert({ product_id: productId, sender_id: me, receiver_id: otherId, body })
    load()
  }

  return (
    <div className="chat">
      <div className="msgs">
        {msgs.map((m) => (
          <div key={m.id} className={m.sender_id === me ? 'msg mine' : 'msg'}>{m.body}</div>
        ))}
        <div ref={end} />
      </div>
      {!isSeller && (
        <div className="chips">
          {QUICK.map((q) => <button key={q} className="ghost small" onClick={() => send(q)}>{q}</button>)}
        </div>
      )}
      <div className="row">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message"
          onKeyDown={(e) => e.key === 'Enter' && send(text)} />
        <button onClick={() => send(text)}>Send</button>
      </div>
    </div>
  )
}
