import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { api } from '../services/api'
import QuoteCard from './QuoteCard'
import { QuoteCardSkeleton } from './Skeleton'

// Feeling → what we search for in the quote library (mood names + tags
// live inside the searchable text, so this reuses the existing system).
const FEELINGS = [
  { label: 'Happy', search: 'Happy', line: 'Hold on to this one.' },
  { label: 'Lost', search: 'Thoughtful', line: 'Maybe these words will find you.' },
  { label: 'Heavy', search: 'Sad', line: 'Set it down here for a while.' },
  { label: 'Hopeful', search: 'Hopeful', line: 'Keep going — it suits you.' },
  { label: 'Lonely', search: 'Lonely', line: 'You are less alone than you think.' },
  { label: 'Loved', search: 'Romantic', line: 'Some words for a full heart.' },
  { label: 'Confused', search: 'Thoughtful', line: 'It’s okay to not know yet.' },
  { label: 'Peaceful', search: 'Peaceful', line: 'Stay here a little longer.' },
  { label: 'Nostalgic', search: 'Nostalgic', line: 'The old days send their love.' },
  { label: 'Numb', search: 'Emotional', line: 'Even quiet is a feeling.' },
]

export default function MoodDiscovery() {
  const [picked, setPicked] = useState(null)   // FEELINGS entry
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [shown, setShown] = useState(3)

  const choose = async (f) => {
    if (picked?.label === f.label) { setPicked(null); setItems([]); return }
    setPicked(f); setLoading(true); setShown(3)
    api.track?.('category_view', 'mood', f.label)
    try {
      const res = await api.getQuotes({ page: 0, pageSize: 9, search: f.search })
      setItems(res.items)
    } catch { setItems([]) }
    setLoading(false)
  }

  return (
    <section id="feeling-today" aria-label="How are you feeling today?" className="relative py-20 sm:py-24 px-5 bg-cream/60">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7 }}
          className="text-center mb-9"
        >
          <h2 className="font-display text-[clamp(1.9rem,4.5vw,2.6rem)] text-charcoal">How are you feeling today?</h2>
          <p className="font-body text-softink mt-2.5 text-[0.95rem]">Choose a feeling — SeRuh will find the words.</p>
        </motion.div>

        <div role="group" aria-label="Pick a feeling" className="flex flex-wrap justify-center gap-2 sm:gap-2.5 max-w-2xl mx-auto">
          {FEELINGS.map(f => (
            <motion.button
              key={f.label}
              onClick={() => choose(f)}
              aria-pressed={picked?.label === f.label}
              whileTap={{ scale: 0.96 }}
              animate={{ scale: picked?.label === f.label ? 1.06 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className={`flex items-center gap-1.5 rounded-full border px-4.5 py-2.5 text-[0.88rem] font-body transition-colors duration-300 ${
                picked?.label === f.label
                  ? 'border-rose bg-rose text-ivory shadow-md shadow-rose/25'
                  : 'border-linec bg-card text-softink hover:border-rose/60 hover:text-rosedeep'
              }`}
            >
              <Heart size={13} aria-hidden="true" className={picked?.label === f.label ? 'fill-ivory/80 text-ivory' : 'text-rose/60'} />
              {f.label}
            </motion.button>
          ))}
        </div>

        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {picked && (
              <motion.div
                key={picked.label}
                initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="mt-12"
              >
                <p className="text-center font-body text-[0.82rem] text-faint">
                  You chose: <span className="text-rosedeep font-medium">{picked.label}</span>
                </p>
                <p className="text-center font-display italic text-[1.25rem] text-charcoal mt-1.5 mb-8">
                  {picked.line}
                </p>

                {loading ? (
                  <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                    <QuoteCardSkeleton /><QuoteCardSkeleton /><QuoteCardSkeleton />
                  </div>
                ) : items.length === 0 ? (
                  <p className="text-center font-body text-softink py-6">
                    We couldn&rsquo;t find those exact words — <a href="#generate" className="text-rosedeep underline underline-offset-2">describe the feeling instead</a>.
                  </p>
                ) : (
                  <>
                    <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
                      {items.slice(0, shown).map((q, i) => <QuoteCard key={q.id} quote={q} index={i} />)}
                    </div>
                    {shown < items.length && (
                      <div className="text-center mt-2">
                        <button
                          onClick={() => setShown(s => s + 3)}
                          className="rounded-full border border-linec bg-card px-6 py-2.5 text-[0.85rem] font-body text-softink hover:border-rose hover:text-rosedeep transition-colors"
                        >
                          Show me more like this
                        </button>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
