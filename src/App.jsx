import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient.js'

export default function App() {
  const [notes, setNotes] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchNotes = useCallback(async () => {
    setError('')

    const { data, error: fetchError } = await supabase
      .from('notes')
      .select('id, content, created_at')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      return
    }

    setNotes(data ?? [])
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadNotes() {
      setLoading(true)
      setError('')

      const { data, error: fetchError } = await supabase
        .from('notes')
        .select('id, content, created_at')
        .order('created_at', { ascending: false })

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
      } else {
        setNotes(data ?? [])
      }

      setLoading(false)
    }

    loadNotes()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleAdd(e) {
    e.preventDefault()

    const trimmed = content.trim()
    if (!trimmed) return

    setSubmitting(true)
    setError('')

    const { error: insertError } = await supabase
      .from('notes')
      .insert({ content: trimmed })

    if (insertError) {
      setError(insertError.message)
      setSubmitting(false)
      return
    }

    setContent('')
    await fetchNotes()
    setSubmitting(false)
  }

  return (
    <main className="app">
      <h1>Minimal Supabase Test</h1>

      <form className="form" onSubmit={handleAdd}>
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a note..."
          disabled={submitting}
        />
        <button type="submit" disabled={submitting || !content.trim()}>
          {submitting ? 'Adding...' : 'Add'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <section className="notes">
        <h2>Notes</h2>
        {loading ? (
          <p className="status">Loading notes...</p>
        ) : notes.length === 0 ? (
          <p className="status">No notes yet.</p>
        ) : (
          <ul>
            {notes.map((note) => (
              <li key={note.id}>
                <span className="note-content">{note.content}</span>
                <time dateTime={note.created_at}>
                  {new Date(note.created_at).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
