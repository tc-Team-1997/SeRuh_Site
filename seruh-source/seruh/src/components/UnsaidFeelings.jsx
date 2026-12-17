import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Copy, Share2, MoreHorizontal, Flag, X } from 'lucide-react'
import { api } from '../services/api'
import { useUi } from '../context/UiContext'
import { useData } from '../context/DataContext'
import { RowSkeleton } from './Skeleton'

const PAGE_SIZE = 10
const REPORT_REASONS = ['Spam', 'Harassment / Abuse', 'Hate or Discrimination', 'Threatening Content', 'Inappropriate Content', 'Copyright Concern', 'Other']

export default function UnsaidFeelings() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [reporting, setReporting] = useState(null) // feeling being reported
  const { copyQuote, openShare, showToast } = useUi()
  const { likedFeelings, toggleFeelingLike, feelingCountOf } = useData()

  const load = useCallback(() => {
    api.getPublicFeelings({ page: 0, pageSize: PAGE_SIZE })
      .then(res => { setItems(res.items); setTotal(res.total); setPage(0); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
    const onRefresh = () => load()
    window.addEventListener('seruh:wall-refresh', onRefresh)
    return () => window.removeEventListener('seruh:wall-refresh', onRefresh)
  }, [load])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const res = await api.getPublicFeelings({ page: page + 1, pageSize: PAGE_SIZE })
      setItems(prev => [...prev, ...res.items])
      setTotal(res.total)
      setPage(p => p + 1)
    } catch { /* quiet */ }
    setLoadingMore(false)
  }

  return (
    <section id="unsaid" className="relative py-24 sm:py-28 px-5">
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <p className="font-body text-[11px] tracking-[0.32em] uppercase text-gold mb-4">The wall</p>
          <h2 className="font-display text-[clamp(2.1rem,5vw,3rem)] text-charcoal">Unsaid Feelings</h2>
          <p className="font-body text-softink mt-3 max-w-md mx-auto">
            Real feelings, shared the moment they were written. Kind, quiet, and safe.
          </p>
        </motion.div>

        {loading ? (
          <RowSkeleton rows={4} />
        ) : items.length === 0 ? (
          <div className="text-center py-14">
            <p className="font-display text-2xl text-charcoal mb-3">The wall is waiting for its first feeling.</p>
            <p className="font-body text-softink mb-7">Maybe it&rsquo;s yours.</p>
            <a href="#write" className="inline-block rounded-full bg-charcoal text-ivory px-7 py-3 text-[0.92rem] hover:bg-rosedeep transition-colors duration-300">
              Write Your Feeling
            </a>
          </div>
        ) : (
          <div className="relative">
            <div aria-hidden="true" className="absolute left-4 sm:left-1/2 top-2 bottom-2 w-px bg-linec" />
            <div className="flex flex-col gap-10">
              {items.map((f, i) => {
                const liked = likedFeelings.has(f.id)
                return (
                  <motion.article
                    key={f.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-30px' }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className={`relative pl-12 sm:pl-0 sm:w-[calc(50%-2rem)] ${i % 2 ? 'sm:ml-auto' : ''}`}
                  >
                    <span aria-hidden="true" className={`absolute top-6 left-[13px] sm:left-auto h-2 w-2 rounded-full bg-rose ${i % 2 ? 'sm:-left-[2.32rem]' : 'sm:-right-[2.32rem]'}`} />
                    <div className="rounded-2xl bg-card border border-linec p-6 sm:p-7 transition-all duration-400 hover:border-rose/45 hover:shadow-lg hover:shadow-rose/[0.07]">
                      {f.title && (
                        <p className="font-body text-[0.72rem] tracking-[0.18em] uppercase text-gold mb-2">{f.title}</p>
                      )}
                      <blockquote className="font-display text-[1.15rem] leading-[1.6] text-charcoal whitespace-pre-line">
                        &ldquo;{f.content}&rdquo;
                      </blockquote>
                      <p className="font-body text-[0.78rem] text-faint mt-4">
                        — {f.display_name || 'Anonymous'} <span aria-hidden="true">·</span>{' '}
                        <span className="text-rose">#{(f.category || '').replace(/\s+/g, '')}</span>
                      </p>
                      {feelingCountOf(f) >= 5 && (
                        <p className="font-body text-[0.74rem] text-rosedeep/80 mt-1.5">Someone else feels this too. 🤍</p>
                      )}
                      <div className="mt-4 pt-3.5 border-t border-linec/70 flex items-center gap-0.5">
                        <button
                          onClick={() => toggleFeelingLike(f)}
                          aria-pressed={liked}
                          aria-label={liked ? 'Unlike this feeling' : 'Like this feeling'}
                          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] tabular-nums transition-colors duration-300 ${
                            liked ? 'text-rosedeep bg-roseveil' : 'text-softink hover:text-rosedeep hover:bg-roseveil/60'
                          }`}
                        >
                          <Heart size={14} className={liked ? 'fill-rose text-rose heart-pop' : ''} aria-hidden="true" />
                          {feelingCountOf(f) >= 2
                            ? <span>{feelingCountOf(f)} <span className="hidden sm:inline">feel this too</span></span>
                            : feelingCountOf(f)}
                        </button>
                        <button
                          onClick={() => copyQuote({ quote: f.content })}
                          aria-label="Copy this feeling"
                          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] text-softink hover:text-rosedeep hover:bg-roseveil/60 transition-colors duration-300"
                        >
                          <Copy size={14} aria-hidden="true" /> Copy
                        </button>
                        <button
                          onClick={() => openShare({ quote: f.content })}
                          aria-label="Share this feeling"
                          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] text-softink hover:text-rosedeep hover:bg-roseveil/60 transition-colors duration-300"
                        >
                          <Share2 size={14} aria-hidden="true" /> Share
                        </button>
                        <button
                          onClick={() => setReporting(f)}
                          aria-label="More options — report this feeling"
                          title="Report"
                          className="ml-auto p-1.5 rounded-full text-faint hover:text-rosedeep hover:bg-roseveil/60 transition-colors duration-300"
                        >
                          <MoreHorizontal size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </div>
            {items.length < total && (
              <div className="text-center mt-12">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-full border border-linec bg-card px-7 py-3 text-[0.88rem] text-softink hover:border-rose hover:text-rosedeep transition-colors disabled:opacity-60"
                >
                  {loadingMore ? 'Listening…' : 'More unsaid feelings'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* report dialog */}
      <AnimatePresence>
        {reporting && (
          <ReportDialog
            feeling={reporting}
            onClose={() => setReporting(null)}
            onDone={(already) => {
              setReporting(null)
              showToast(already ? 'You already told us about this one. 🕊️' : 'Thank you for telling us. We’ll take a look. 🕊️')
            }}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

function ReportDialog({ feeling, onClose, onDone }) {
  const [reason, setReason] = useState(null)
  const [busy, setBusy] = useState(false)
  const [desc, setDesc] = useState('')
  const { showToast } = useUi()

  const submit = async () => {
    if (!reason) { showToast('Choose a reason first.'); return }
    setBusy(true)
    try {
      const res = await api.reportFeeling(feeling.id, reason, desc)
      onDone(res?.already)
    } catch {
      showToast('Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 overflow-y-auto"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      role="dialog" aria-modal="true" aria-label="Report this feeling"
    >
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="relative w-full max-w-sm rounded-2xl bg-card border border-linec p-7 shadow-2xl my-8"
      >
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-2 rounded-full text-softink hover:text-charcoal hover:bg-cream transition-colors">
          <X size={17} aria-hidden="true" />
        </button>
        <p className="font-body text-[11px] tracking-[0.22em] uppercase text-gold mb-2 flex items-center gap-1.5">
          <Flag size={12} aria-hidden="true" /> Report
        </p>
        <p className="font-display text-[1.05rem] text-charcoal leading-snug line-clamp-2 mb-5">&ldquo;{feeling.content}&rdquo;</p>

        <div className="flex flex-col gap-1.5 mb-4" role="radiogroup" aria-label="Reason">
          {REPORT_REASONS.map(r => (
            <button key={r} role="radio" aria-checked={reason === r} onClick={() => setReason(r)}
              className={`rounded-xl border px-4 py-2.5 text-[0.86rem] font-body text-left transition-colors ${
                reason === r ? 'border-rose bg-roseveil text-rosedeep' : 'border-linec text-softink hover:border-rose/60'
              }`}>
              {r}
            </button>
          ))}
        </div>
        <textarea
          value={desc} onChange={e => setDesc(e.target.value)} maxLength={500} rows={2}
          placeholder="Anything more we should know? (optional)"
          className="w-full rounded-xl bg-ivory border border-linec px-4 py-2.5 text-[0.88rem] text-charcoal placeholder:text-faint focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/25 font-body resize-y mb-4"
        />
        <button onClick={submit} disabled={busy}
          className="w-full rounded-full bg-charcoal text-ivory px-6 py-3 text-[0.9rem] hover:bg-rosedeep transition-colors disabled:opacity-60">
          {busy ? 'Sending…' : 'Send report'}
        </button>
      </motion.div>
    </motion.div>
  )
}
