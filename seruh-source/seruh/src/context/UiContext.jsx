import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, MessageCircle, Link2, Download } from 'lucide-react'
import { api } from '../services/api'

const UiContext = createContext(null)
export const useUi = () => useContext(UiContext)

/* Copy helper with a fallback for older browsers */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    } catch {
      return false
    }
  }
}

/* ── SeRuh share-card painter (small pieces of art, on brand) ── */
const CARD_TEMPLATES = {
  ivory: { bg: '#FAF6EF', ink: '#2E2A33', soft: '#6F6674', accent: '#B76E79', gold: '#C2A878', wash: 'rgba(183,110,121,0.07)' },
  dusk:  { bg: '#2E2A33', ink: '#F5EFE6', soft: '#C9C1CF', accent: '#D89AA4', gold: '#D9C193', wash: 'rgba(216,154,164,0.08)' },
}

async function drawShareCard(canvas, text, meta, templateKey) {
  const t = CARD_TEMPLATES[templateKey] ?? CARD_TEMPLATES.ivory
  const W = 1080, H = 1350
  canvas.width = W; canvas.height = H
  const x = canvas.getContext('2d')
  try { await document.fonts.load('italic 500 64px "Cormorant Garamond"'); await document.fonts.load('400 30px "Karla"') } catch { /* fallback fonts */ }

  x.fillStyle = t.bg; x.fillRect(0, 0, W, H)
  // soft washes
  const g1 = x.createRadialGradient(W * 0.15, H * 0.12, 40, W * 0.15, H * 0.12, 480)
  g1.addColorStop(0, t.wash); g1.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g1; x.fillRect(0, 0, W, H)
  const g2 = x.createRadialGradient(W * 0.88, H * 0.9, 40, W * 0.88, H * 0.9, 520)
  g2.addColorStop(0, t.wash); g2.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g2; x.fillRect(0, 0, W, H)
  // frame
  x.strokeStyle = t.gold + '55'; x.lineWidth = 3
  x.strokeRect(54, 54, W - 108, H - 108)

  // opening quote mark
  x.fillStyle = t.accent + '66'
  x.font = 'italic 500 170px "Cormorant Garamond", Georgia, serif'
  x.fillText('“', 110, 300)

  // quote text, wrapped + centered
  const words = text.split(/\s+/)
  let size = text.length > 220 ? 52 : text.length > 120 ? 62 : 72
  x.font = `500 ${size}px "Cormorant Garamond", Georgia, serif`
  const maxW = W - 260
  const lines = []
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (x.measureText(test).width > maxW && line) { lines.push(line); line = w } else { line = test }
  }
  if (line) lines.push(line)
  const lh = size * 1.42
  let y = H / 2 - ((lines.length - 1) * lh) / 2 - 30
  x.fillStyle = t.ink
  x.textAlign = 'center'
  for (const l of lines) { x.fillText(l, W / 2, y); y += lh }

  // meta line
  if (meta) {
    x.font = '400 30px "Karla", sans-serif'
    x.fillStyle = t.soft
    x.fillText(meta, W / 2, y + 34)
  }

  // footer wordmark
  x.font = '500 58px "Cormorant Garamond", Georgia, serif'
  x.fillStyle = t.ink
  x.fillText('Se', W / 2 - 42, H - 176)
  x.fillStyle = t.accent
  x.fillText('Ruh', W / 2 + 46, H - 176)
  x.textAlign = 'center'
  x.font = 'italic 400 32px "Cormorant Garamond", Georgia, serif'
  x.fillStyle = t.soft
  x.fillText('Where Feelings Find Words.', W / 2, H - 118)
  x.textAlign = 'start'
}

export function UiProvider({ children }) {
  const [toast, setToast] = useState(null)
  const [shareQuote, setShareQuote] = useState(null)
  const [template, setTemplate] = useState('ivory')
  const timer = useRef(null)
  const canvasRef = useRef(null)

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const copyQuote = useCallback(async (q) => {
    const ok = await copyText(`${q.quote}\n\n— SeRuh`)
    if (q?.id) api.track?.('quote_copy', 'quote', q.id)
    showToast(ok ? 'Copied to your heart… ✨' : "Couldn't copy — please select the text.")
  }, [showToast])

  const openShare = useCallback(async (q) => {
    if (q?.id) api.track?.('quote_share', 'quote', q.id)
    setShareQuote(q)
  }, [])

  // paint the share card whenever the sheet opens or template changes
  useEffect(() => {
    if (shareQuote && canvasRef.current) {
      const meta = [shareQuote.category, shareQuote.mood].filter(Boolean).join(' · ')
      drawShareCard(canvasRef.current, shareQuote.quote, meta, template)
    }
  }, [shareQuote, template])

  const nativeShare = async () => {
    const text = `${shareQuote.quote}\n\n— SeRuh · Where Feelings Find Words`
    if (navigator.share) {
      try { await navigator.share({ title: 'SeRuh', text, url: window.location.href }); return true } catch { /* cancelled */ }
    }
    return false
  }

  const downloadCard = () => {
    try {
      const a = document.createElement('a')
      a.download = 'seruh-feeling.png'
      a.href = canvasRef.current.toDataURL('image/png')
      a.click()
      showToast('Card saved — perfect for Instagram ✨')
    } catch {
      showToast("Couldn't create the card here. Try on the live site.")
    }
  }

  const shareText = shareQuote ? `${shareQuote.quote}\n\n— SeRuh · ${window.location.href}` : ''
  const waLink = `https://wa.me/?text=${encodeURIComponent(shareText)}`
  const xLink = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareQuote ? `${shareQuote.quote}\n\n— SeRuh` : '')}&url=${encodeURIComponent(window.location.href)}`
  const fbLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(shareQuote?.quote ?? '')}`

  const actionCls = 'flex items-center gap-2.5 rounded-xl border border-linec px-4 py-2.5 text-[0.85rem] text-charcoal hover:border-rose hover:text-rosedeep transition-colors'

  return (
    <UiContext.Provider value={{ showToast, copyQuote, openShare }}>
      {children}

      {/* ── Share sheet: a small piece of art ───────────── */}
      <AnimatePresence>
        {shareQuote && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-4 overflow-y-auto"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            role="dialog" aria-modal="true" aria-label="Share this feeling"
          >
            <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm" onClick={() => setShareQuote(null)} />
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative w-full max-w-md rounded-2xl bg-card border border-linec shadow-2xl shadow-charcoal/10 p-6 sm:p-7 my-8"
            >
              <button
                onClick={() => setShareQuote(null)}
                aria-label="Close share options"
                className="absolute top-4 right-4 z-10 p-2 rounded-full text-softink hover:text-charcoal hover:bg-cream transition-colors"
              >
                <X size={17} aria-hidden="true" />
              </button>
              <p className="font-body text-[11px] tracking-[0.22em] uppercase text-gold mb-4">Share this feeling</p>

              {/* card preview + templates */}
              <div className="rounded-xl overflow-hidden border border-linec mb-3">
                <canvas ref={canvasRef} className="w-full h-auto block" aria-label="Share card preview" role="img" />
              </div>
              <div className="flex items-center justify-center gap-2 mb-5" role="group" aria-label="Card style">
                {Object.keys(CARD_TEMPLATES).map(k => (
                  <button key={k} onClick={() => setTemplate(k)} aria-pressed={template === k}
                    className={`h-6 w-6 rounded-full border-2 transition-all ${template === k ? 'border-rose scale-110' : 'border-linec'}`}
                    style={{ background: CARD_TEMPLATES[k].bg }} aria-label={`${k} card style`} />
                ))}
                <button onClick={downloadCard}
                  className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-charcoal text-ivory px-4 py-1.5 text-[0.8rem] hover:bg-rosedeep transition-colors">
                  <Download size={13} aria-hidden="true" /> Download card
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a href={waLink} target="_blank" rel="noopener noreferrer" className={actionCls}>
                  <MessageCircle size={16} className="text-rose" aria-hidden="true" /> WhatsApp
                </a>
                <a href={xLink} target="_blank" rel="noopener noreferrer" className={actionCls}>
                  <span aria-hidden="true" className="text-rose font-semibold text-[15px] leading-none w-4 text-center">𝕏</span> X
                </a>
                <a href={fbLink} target="_blank" rel="noopener noreferrer" className={actionCls}>
                  <span aria-hidden="true" className="text-rose font-display font-semibold text-[17px] leading-none w-4 text-center">f</span> Facebook
                </a>
                <button
                  onClick={async () => { await copyText(shareText); showToast('Copied with link ✨') }}
                  className={actionCls}
                >
                  <Link2 size={16} className="text-rose" aria-hidden="true" /> Copy link
                </button>
              </div>
              {typeof navigator !== 'undefined' && !!navigator.share && (
                <button onClick={nativeShare}
                  className="mt-2 w-full rounded-xl border border-linec px-4 py-2.5 text-[0.85rem] text-softink hover:border-rose hover:text-rosedeep transition-colors">
                  More options…
                </button>
              )}
              <p className="font-body text-[0.7rem] text-faint text-center mt-3">
                For Instagram: download the card, then post it. 🤍
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Toast ──────────────────────────────────────── */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-6 left-0 right-0 z-[100] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="rounded-full bg-charcoal text-ivory text-sm px-5 py-2.5 shadow-lg shadow-charcoal/20 font-body"
            >
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </UiContext.Provider>
  )
}
