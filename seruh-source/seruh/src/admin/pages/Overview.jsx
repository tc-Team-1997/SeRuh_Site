import { useEffect, useState } from 'react'
import { Quote, Inbox, ShieldAlert, Flag, Heart, Bookmark, ArrowRight } from 'lucide-react'
import { adminApi } from '../adminApi'
import { RowSkeleton } from '../../components/Skeleton'

// Every card is clickable — it opens the section where that number lives.
const CARDS = [
  { key: 'total_quotes', label: 'Total Quotes', icon: Quote, target: 'quotes', hint: 'Manage Quotes' },
  { key: 'published_feelings', label: 'Published Feelings', icon: Inbox, target: 'moderation', hint: 'Moderation & Reports' },
  { key: 'flagged_feelings', label: 'Needs Review', icon: ShieldAlert, target: 'moderation', hint: 'Review now', highlight: true },
  { key: 'open_reports', label: 'Open Reports', icon: Flag, target: 'moderation', hint: 'Reports', highlight: true },
  { key: 'total_likes', label: 'Total Likes', icon: Heart, target: 'analytics', hint: 'SeRuh Analytics' },
  { key: 'total_saves', label: 'Saved Quotes', icon: Bookmark, target: 'analytics', hint: 'SeRuh Analytics' },
]

export default function Overview({ go }) {
  const [stats, setStats] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const to = new Date().toISOString()
    const from = new Date(Date.now() - 30 * 86400_000).toISOString()
    adminApi.analyticsOverview(from, to).then(setStats).catch(() => setFailed(true))
  }, [])

  return (
    <div>
      <h1 className="font-display text-3xl text-charcoal mb-2">Overview</h1>
      <p className="font-body text-softink text-[0.92rem] mb-8">How SeRuh is feeling today. Click any card to open its section.</p>

      {failed ? (
        <p className="font-body text-softink">Couldn&rsquo;t load statistics. Please refresh.</p>
      ) : !stats ? (
        <RowSkeleton rows={2} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CARDS.map(({ key, label, icon: Icon, target, hint, highlight }) => (
            <button
              key={key}
              onClick={() => go?.(target)}
              className={`group text-left rounded-2xl border p-6 transition-all duration-300 cursor-pointer
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose
                hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose/[0.08] hover:border-rose/50 ${
                highlight && (stats[key] ?? 0) > 0
                  ? 'bg-roseveil border-rose/40'
                  : 'bg-card border-linec'
              }`}
            >
              <div className="flex items-center gap-2.5 mb-3">
                <Icon size={16} aria-hidden="true" className={highlight && (stats[key] ?? 0) > 0 ? 'text-rosedeep' : 'text-gold'} />
                <p className="font-body text-[0.78rem] tracking-[0.14em] uppercase text-softink">{label}</p>
              </div>
              <p className="font-display text-4xl text-charcoal tabular-nums">{(stats[key] ?? 0).toLocaleString()}</p>
              <p className="font-body text-[0.75rem] text-faint mt-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {hint} <ArrowRight size={12} aria-hidden="true" className="text-rose" />
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
