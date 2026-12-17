import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles, Heart, Bookmark, Copy, Share2 } from 'lucide-react'
import { api } from '../services/api'
import { useUi } from '../context/UiContext'
import { useData } from '../context/DataContext'

export default function RandomQuote() {
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(false)
  const { showToast, copyQuote, openShare } = useUi()
  const { likedQuotes, savedMap, toggleQuoteLike, toggleQuoteSave, likeCountOf } = useData()

  const give = async () => {
    setLoading(true)
    try {
      api.track?.('random_quote')
      const next = await api.getRandomQuote(quote?.id ?? null)
      setQuote(next)
    } catch {
      showToast('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  const liked = quote ? likedQuotes.has(quote.id) : false
  const saved = quote ? savedMap.has(quote.id) : false

  return (
    <section id="random" aria-label="Surprise me" className="relative py-24 px-5 overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="blob blob-b w-96 h-96 left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 opacity-70" style={{ background: 'rgba(169,155,184,0.13)' }} />
      </div>

      <div className="relative mx-auto max-w-2xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7 }}
          className="font-display italic text-xl text-softink mb-8"
        >
          Sometimes you don&rsquo;t know what you need to hear — until you hear it.
        </motion.p>

        <motion.button
          initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay: 0.1 }}
          whileTap={{ scale: 0.97 }}
          onClick={give}
          disabled={loading}
          className="inline-flex items-center gap-2.5 rounded-full border border-gold/60 bg-card text-charcoal px-8 py-4 text-[0.95rem] shadow-md shadow-gold/10 hover:border-gold hover:shadow-lg hover:shadow-gold/15 transition-all duration-300 disabled:opacity-70"
        >
          <Sparkles size={17} className={`text-gold ${loading ? 'animate-pulse' : ''}`} aria-hidden="true" />
          {loading ? 'Finding a few words for you…' : '✦ Surprise Me'}
        </motion.button>

        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {quote && !loading && (
              <motion.figure
                key={quote.id}
                initial={{ opacity: 0, y: 18, scale: 0.985, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="mt-12"
              >
                <p className="font-body text-[0.78rem] tracking-[0.2em] uppercase text-gold mb-5">✦ A little something for you…</p>
                <blockquote className="font-display text-[clamp(1.4rem,3.5vw,1.9rem)] leading-[1.5] text-charcoal whitespace-pre-line">
                  {quote.quote}
                </blockquote>
                <figcaption className="font-body text-[0.82rem] tracking-[0.16em] text-faint mt-5">
                  #{quote.category.replace(/\s+/g, '')} · — {quote.author || 'SeRuh'}
                </figcaption>

                <div className="mt-7 flex flex-wrap justify-center gap-2">
                  <button onClick={() => toggleQuoteLike(quote)} aria-pressed={liked}
                    className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-[0.82rem] tabular-nums transition-colors ${liked ? 'border-rose bg-roseveil text-rosedeep' : 'border-linec text-softink hover:border-rose hover:text-rosedeep'}`}>
                    <Heart size={14} className={liked ? 'fill-rose text-rose heart-pop' : ''} aria-hidden="true" /> {likeCountOf(quote)}
                  </button>
                  <button onClick={() => toggleQuoteSave(quote)} aria-pressed={saved}
                    className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-[0.82rem] transition-colors ${saved ? 'border-rose bg-roseveil text-rosedeep' : 'border-linec text-softink hover:border-rose hover:text-rosedeep'}`}>
                    <Bookmark size={14} className={saved ? 'fill-rose text-rose' : ''} aria-hidden="true" /> {saved ? 'Saved' : 'Save'}
                  </button>
                  <button onClick={() => copyQuote(quote)}
                    className="flex items-center gap-1.5 rounded-full border border-linec px-4 py-2 text-[0.82rem] text-softink hover:border-rose hover:text-rosedeep transition-colors">
                    <Copy size={14} aria-hidden="true" /> Copy
                  </button>
                  <button onClick={() => openShare(quote)}
                    className="flex items-center gap-1.5 rounded-full border border-linec px-4 py-2 text-[0.82rem] text-softink hover:border-rose hover:text-rosedeep transition-colors">
                    <Share2 size={14} aria-hidden="true" /> Share
                  </button>
                  <button onClick={give}
                    className="flex items-center gap-1.5 rounded-full bg-charcoal text-ivory px-4.5 py-2 text-[0.82rem] hover:bg-rosedeep transition-colors">
                    <Sparkles size={14} aria-hidden="true" /> Again
                  </button>
                </div>
              </motion.figure>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
