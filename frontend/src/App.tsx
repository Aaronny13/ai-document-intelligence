import { useState, useEffect } from 'react'
import './App.css'

const API_BASE = 'http://localhost:8000'

interface Source {
  text: string
  page_number: number
  relevance_score: number
}

function App() {
  const [documentId, setDocumentId] = useState<string | null>(null)
  const [filename, setFilename] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [sources, setSources] = useState<Source[]>([])
  const [asking, setAsking] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 12400)

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    const audioCtx = new AudioCtx()

    function playKeySound() {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'square'
      osc.frequency.value = 650 + Math.random() * 250
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.03)
    }

    const typingWindows = [
      [1000, 1500],
      [2800, 3300],
      [4600, 5100],
      [6400, 6900],
      [7000, 10800],
    ]

    const startTime = Date.now()
    const tick = setInterval(() => {
      const elapsed = Date.now() - startTime
      const inWindow = typingWindows.some(([start, end]) => elapsed >= start && elapsed <= end)
      if (inWindow) playKeySound()
    }, 65)

    return () => {
      clearTimeout(timer)
      clearInterval(tick)
      audioCtx.close()
    }
  }, [])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)
    setAnswer(null)
    setSources([])

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_BASE}/documents/upload`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
      const data = await res.json()
      setDocumentId(data.document_id)
      setFilename(data.filename)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleAsk() {
    if (!documentId || !question.trim()) return

    setAsking(true)
    setError(null)

    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_id: documentId,
          question: question,
          top_k: 5,
        }),
      })
      if (!res.ok) throw new Error(`Query failed: ${res.status}`)
      const data = await res.json()
      setAnswer(data.answer)
      setSources(data.sources || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Query failed')
    } finally {
      setAsking(false)
    }
  }

  function handleSpeak() {
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    if (!answer) return

    const utterance = new SpeechSynthesisUtterance(answer)
    utterance.rate = 1
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  return (
    <>
      {showIntro && (
        <div className="intro-screen">
          <p className="intro-title">DOCUMENT INTELLIGENCE</p>
          <div className="intro-robot">
            <div className="intro-antenna" />
            <div className="intro-face">
              <div className="intro-eye" />
              <div className="intro-eye" />
            </div>
          </div>
          <div className="intro-terminal">
            <p className="intro-line line-1">&gt; initializing neural core...</p>
            <p className="intro-line line-2">&gt; loading document engine...</p>
            <p className="intro-line line-3">&gt; connecting to NIM API...</p>
            <p className="intro-line line-4">&gt; ready.</p>
          </div>
          <div className="intro-credit-wrap">
            <p className="intro-credit">Built by Aaron Sackitey Teye · Founder, Nexaflow Digital</p>
          </div>
        </div>
      )}

      <div id="app-shell" className={showIntro ? 'app-hidden' : 'app-visible'}>
        <header>
          <h1>Document Intelligence</h1>
          <p className="subtitle">Upload a PDF. Ask it anything.</p>
        </header>

        <section className="upload-zone">
          {!documentId ? (
            <label className="upload-label">
              <input type="file" accept=".pdf" onChange={handleUpload} hidden />
              {uploading ? 'Uploading...' : 'Choose a PDF to upload'}
            </label>
          ) : (
            <div className="doc-active">
              <span className="doc-name">{filename}</span>
              <button
                className="btn-ghost"
                onClick={() => {
                  setDocumentId(null)
                  setFilename(null)
                  setAnswer(null)
                  setSources([])
                  window.speechSynthesis.cancel()
                  setSpeaking(false)
                }}
              >
                Upload different file
              </button>
            </div>
          )}
        </section>

        {error && <div className="error-box">{error}</div>}

        {documentId && (
          <section className="chat-zone">
            <div className="ask-row">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                placeholder="Ask a question about this document..."
              />
              <button onClick={handleAsk} disabled={asking || !question.trim()}>
                {asking ? 'Thinking...' : 'Ask'}
              </button>
            </div>

            {answer && (
              <div className="answer-box">
                <div className="answer-header">
                  <button className="btn-speak" onClick={handleSpeak}>
                    {speaking ? '■ Stop' : '▶ Listen'}
                  </button>
                </div>
                <p className="answer-text">{answer}</p>
                {sources.length > 0 && (
                  <div className="sources">
                    <span className="sources-label">Sources</span>
                    <ul>
                      {sources.map((s, i) => (
                        <li key={i}>
                          <span className="page-tag">p.{s.page_number}</span> {s.text}
                          <span className="score-tag">
                            {' '}
                            ({Math.round(s.relevance_score * 100)}% match)
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </>
  )
}

export default App