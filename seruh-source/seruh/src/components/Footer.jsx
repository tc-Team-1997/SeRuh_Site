import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

const LINKS = [
  { label: 'Explore', href: '#explore' },
  { label: 'Write Your Feeling', href: '#write' },
  { label: 'Daily SeRuh', href: '#today' },
  { label: 'About', href: '#story' },
]

const NOTES = {
  privacy: {
    title: 'Privacy',
    body: `Your feelings belong to you.

Private posts are visible only to you. Anonymous posts never show your name, email or identity. We store only what the site needs to work — your account details (if you create one), your posts, likes and saves. We don't sell data, we don't run ads, and we don't track you across the internet.

You can delete your feelings, or your whole account, at any time from My SeRuh → Settings.`,
  },
  terms: {
    title: 'Terms',
    body: `SeRuh is a quiet corner of the internet — please keep it kind.

Share only words that are yours. Don't post spam, harassment, hate, threats or anything illegal. Content is screened automatically and may be reviewed or removed to keep the space safe. Public and anonymous posts are visible to everyone and may be shared by other visitors.

SeRuh is a place for expression, not a substitute for professional support. If you are struggling, please reach out to someone you trust.`,
  },
}

export default function Footer() {
  const [note, setNote] = useState(null)

  return (
    <footer className="bg-charcoal text-ivory/80">
      <div className="mx-auto max-w-6xl px-6 py-16 text-center">
        <p className="font-display text-3xl text-ivory">
          Se<span className="text-rose">Ruh</span>
        </p>
        <p className="font-display italic text-ivory/70 mt-2">Where Feelings Find Words.</p>

        <nav aria-label="Footer" className="mt-9 flex flex-wrap justify-center gap-x-7 gap-y-3">
          {LINKS.map(l => (
            <a key={l.href} href={l.href} className="font-body text-[0.88rem] text-ivory/60 hover:text-ivory transition-colors">
              {l.label}
            </a>
          ))}
          <button onClick={() => setNote('privacy')} className="font-body text-[0.88rem] text-ivory/60 hover:text-ivory transition-colors">
            Privacy
          </button>
          <button onClick={() => setNote('terms')} className="font-body text-[0.88rem] text-ivory/60 hover:text-ivory transition-colors">
            Terms
          </button>
        </nav>

        <div aria-hidden="true" className="mx-auto mt-10 mb-8 h-px w-20 bg-ivory/15" />

        <p className="font-display italic text-ivory/50 text-[0.95rem]">
          For everything that words couldn&rsquo;t say.
        </p>
        <p className="font-body text-[0.75rem] text-ivory/35 mt-4 tracking-wide">© SeRuh</p>
      </div>

      <AnimatePresence>
        {note && (
          <motion.div
            className="fixed inset-0 z-[95] flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            role="dialog" aria-modal="true" aria-label={NOTES[note].title}
          >
            <div className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm" onClick={() => setNote(null)} />
            <motion.div
              initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative w-full max-w-md rounded-2xl bg-card border border-linec p-8 shadow-2xl max-h-[80svh] overflow-y-auto"
            >
              <button onClick={() => setNote(null)} aria-label="Close"
                className="absolute top-4 right-4 p-2 rounded-full text-softink hover:text-charcoal hover:bg-cream transition-colors">
                <X size={17} aria-hidden="true" />
              </button>
              <h3 className="font-display text-2xl text-charcoal mb-4">{NOTES[note].title}</h3>
              <p className="font-body text-[0.92rem] text-softink whitespace-pre-line leading-relaxed">{NOTES[note].body}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  )
}
