import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Send, Globe2, VenetianMask, Lock } from 'lucide-react'
import { MOODS, CATEGORIES } from '../data/quotes'
import { api } from '../services/api'
import { useUi } from '../context/UiContext'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'

const VISIBILITIES = [
  { key: 'PUBLIC', label: 'Everyone', icon: Globe2, sub: 'Public — on the wall, with your name' },
  { key: 'ANONYMOUS', label: 'No one needs to know it’s me', icon: VenetianMask, sub: 'Anonymous — on the wall, no name shown' },
  { key: 'PRIVATE', label: 'Just me', icon: Lock, sub: 'Private — only you, inside My SeRuh' },
]

export default function SubmitFeelingForm() {
  const { showToast } = useUi()
  const { categories } = useData()
  const { user } = useAuth() ?? {}
  const [visibility, setVisibility] = useState('PUBLIC')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(null)      // success message
  const [rejected, setRejected] = useState('') // gentle rejection message

  const categoryOptions = categories.length ? categories : CATEGORIES.map(c => c.label)

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.target
    const d = Object.fromEntries(new FormData(form).entries())

    const content = (d.quote || '').trim()
    if (content.length < 3) { showToast('Give your feeling a few more words.'); return }
    if (content.length > 1000) { showToast('A little shorter, maybe — 1000 characters at most.'); return }

    setSending(true); setRejected('')
    try {
      const res = await api.publishFeeling({
        title: (d.title || '').trim(),
        content,
        category: d.category, mood: d.mood,
        visibility,
        name: user?.name || (d.name || '').trim(),
        honeypot: d['bot-field'] || '',
      })
      if (res.ok === false) {
        setRejected(res.message || 'SeRuh couldn’t publish this one. Please try again.')
      } else {
        setDone(res.message || 'Your words are out there now. ❤️')
        form.reset()
        api.track?.('feeling_submit', 'feeling', res.id ?? null, { visibility })
        if (visibility !== 'PRIVATE') window.dispatchEvent(new Event('seruh:wall-refresh'))
        setVisibility('PUBLIC')
      }
    } catch (err) {
      const m = String(err?.message || '')
      showToast(m.includes('short') ? 'Give your feeling a few more words.' : 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const inputCls =
    'w-full rounded-xl bg-ivory border border-linec px-4.5 py-3 text-[0.95rem] text-charcoal ' +
    'placeholder:text-faint focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/25 transition-shadow font-body'
  const labelCls = 'block font-body text-[0.82rem] font-medium text-softink mb-2'

  return (
    <section id="write" className="relative py-24 sm:py-28 px-5">
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <p className="font-body text-[11px] tracking-[0.32em] uppercase text-gold mb-4">Unsaid Words</p>
          <h2 className="font-display text-[clamp(2.1rem,5vw,3rem)] text-charcoal">Write Your Feeling</h2>
          <p className="font-body text-softink mt-3">For everything you never got to say.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[1.5rem] bg-card border border-linec p-7 sm:p-10 shadow-xl shadow-charcoal/[0.05]"
        >
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center py-14"
              >
                <p className="font-display text-3xl text-charcoal mb-3">{done}</p>
                <div className="flex justify-center gap-3 flex-wrap mt-8">
                  {!done.includes('My SeRuh') && (
                    <a href="#unsaid" onClick={() => setDone(null)}
                      className="rounded-full bg-charcoal text-ivory px-6 py-2.5 text-[0.88rem] hover:bg-rosedeep transition-colors">
                      See it on the wall
                    </a>
                  )}
                  <button onClick={() => setDone(null)}
                    className="rounded-full border border-linec px-6 py-2.5 text-[0.88rem] text-softink hover:border-rose hover:text-rosedeep transition-colors">
                    Write another
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}
                name="seruh-feelings"
                method="POST"
                data-netlify="true"
                netlify-honeypot="bot-field"
                onSubmit={onSubmit}
                className="flex flex-col gap-5"
              >
                <input type="hidden" name="form-name" value="seruh-feelings" />
                <p className="hidden" aria-hidden="true">
                  <label>Leave this field empty: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
                </p>

                <div>
                  <label htmlFor="sf-title" className={labelCls}>Title <span className="text-faint font-normal">(optional)</span></label>
                  <input id="sf-title" name="title" maxLength={120} placeholder="A name for this feeling…" className={inputCls} />
                </div>

                <div>
                  <label htmlFor="sf-quote" className={labelCls}>How are you feeling? <span className="text-rose">*</span></label>
                  <textarea
                    id="sf-quote" name="quote" required rows={5} maxLength={1000}
                    placeholder="Write what you cannot say out loud…"
                    className={`${inputCls} resize-y font-display text-lg leading-relaxed`}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="sf-category" className={labelCls}>Category</label>
                    <select id="sf-category" name="category" className={inputCls} defaultValue="Heartfelt">
                      {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sf-mood" className={labelCls}>Mood</label>
                    <select id="sf-mood" name="mood" className={inputCls} defaultValue="Emotional">
                      {MOODS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>

                {/* visibility */}
                <div>
                  <p className={labelCls}>Who should see this?</p>
                  <div role="radiogroup" aria-label="Who should see this" className="grid sm:grid-cols-3 gap-2.5">
                    {VISIBILITIES.map(({ key, label, icon: Icon, sub }) => (
                      <button
                        type="button" key={key} role="radio" aria-checked={visibility === key}
                        onClick={() => setVisibility(key)}
                        className={`rounded-xl border px-4 py-3.5 text-left transition-all duration-300 ${
                          visibility === key ? 'border-rose bg-roseveil' : 'border-linec bg-ivory hover:border-rose/50'
                        }`}
                      >
                        <span className={`flex items-center gap-2 font-body text-[0.9rem] font-medium ${visibility === key ? 'text-rosedeep' : 'text-charcoal'}`}>
                          <Icon size={15} aria-hidden="true" className={visibility === key ? 'text-rose' : 'text-faint'} /> {label}
                        </span>
                        <span className="block font-body text-[0.72rem] text-faint mt-1 leading-snug">{sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {visibility === 'PUBLIC' && !user && (
                  <div>
                    <label htmlFor="sf-name" className={labelCls}>Name <span className="text-faint font-normal">(shown with your feeling — leave empty to stay unnamed)</span></label>
                    <input id="sf-name" name="name" maxLength={80} placeholder="How should we remember you?" className={inputCls} />
                  </div>
                )}

                {rejected && (
                  <p role="alert" className="font-body text-[0.9rem] text-rosedeep bg-roseveil/60 border border-rose/30 rounded-xl px-4 py-3">
                    {rejected}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="mt-2 inline-flex items-center justify-center gap-2.5 rounded-full bg-charcoal text-ivory px-8 py-4 text-[0.95rem] hover:bg-rosedeep transition-colors duration-300 disabled:opacity-60"
                >
                  <Send size={16} aria-hidden="true" />
                  {sending ? 'Publishing…' : 'Publish Feeling'}
                </button>
                <p className="font-body text-[0.75rem] text-faint text-center -mt-1">
                  Publishes instantly. SeRuh quietly keeps the space safe in the background. 🕊️
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
