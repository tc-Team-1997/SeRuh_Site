import { useCallback, useEffect, useState } from 'react'
import { Check, Archive, Trash2, ArchiveRestore, Flag, ShieldCheck } from 'lucide-react'
import { adminApi } from '../adminApi'
import { useUi } from '../../context/UiContext'
import { RowSkeleton } from '../../components/Skeleton'

const TABS = [
  { key: 'flagged', label: 'Flagged' },
  { key: 'reports', label: 'Reports' },
  { key: 'removed', label: 'Removed' },
  { key: 'history', label: 'History' },
]

function fmt(iso) {
  if (!iso) return ''
  try { return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return '' }
}

export default function Moderation() {
  const { showToast } = useUi()
  const [tab, setTab] = useState('flagged')
  const [items, setItems] = useState(null)
  const [tick, setTick] = useState(0)

  const load = useCallback(() => {
    setItems(null)
    const call =
      tab === 'flagged' ? adminApi.flaggedFeelings(0)
      : tab === 'reports' ? adminApi.reports('OPEN', 0)
      : tab === 'removed' ? adminApi.removedFeelings(0)
      : adminApi.moderationLogs(0)
    call.then(setItems).catch(() => { setItems([]); showToast('Something went wrong. Please refresh.') })
  }, [tab, showToast])

  useEffect(() => { load() }, [load, tick])

  const act = async (fn, msg) => {
    try { await fn(); showToast(msg); setTick(t => t + 1) }
    catch { showToast('Something went wrong. Please try again.') }
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-charcoal mb-2">Moderation &amp; Reports</h1>
      <p className="font-body text-softink text-[0.92rem] mb-6">
        Feelings publish instantly — only the exceptions land here: automatically flagged content, user reports, and removals.
      </p>

      <div role="tablist" aria-label="Moderation" className="flex flex-wrap gap-2 mb-6">
        {TABS.map(t => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`rounded-full border px-4.5 py-2 text-[0.82rem] font-body transition-colors ${
              tab === t.key ? 'border-rose bg-rose text-ivory' : 'border-linec bg-card text-softink hover:border-rose/60'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {!items ? <RowSkeleton rows={5} /> : items.length === 0 ? (
        <p className="font-body text-softink py-12 text-center">
          {tab === 'flagged' ? 'Nothing needs your eyes right now. 🕊️'
            : tab === 'reports' ? 'No open reports — all quiet.'
            : tab === 'removed' ? 'Nothing removed or archived.'
            : 'No moderation activity yet.'}
        </p>
      ) : tab === 'history' ? (
        <div className="flex flex-col gap-2">
          {items.map(l => (
            <div key={l.id} className="rounded-xl bg-card border border-linec px-4.5 py-3 font-body text-[0.82rem] text-softink flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <SourceTag source={l.source} />
              <b className="text-charcoal">{l.action}</b>
              {l.decision && <span>→ {l.decision}</span>}
              {l.risk_score != null && <span className="tabular-nums">risk {Number(l.risk_score).toFixed(2)}</span>}
              {l.reason && <span className="text-faint">({l.reason})</span>}
              {l.content && <span className="italic text-faint line-clamp-1">“{l.content}”</span>}
              <span className="ml-auto text-faint">{fmt(l.created_at)}</span>
            </div>
          ))}
        </div>
      ) : tab === 'reports' ? (
        <div className="flex flex-col gap-3">
          {items.map(r => (
            <article key={r.id} className="rounded-2xl bg-card border border-linec p-5 sm:p-6">
              <p className="font-body text-[0.78rem] text-rosedeep font-medium flex items-center gap-1.5 mb-2">
                <Flag size={13} aria-hidden="true" /> {r.reason}
                {r.report_count > 1 && <span className="text-faint font-normal">· {r.report_count} reports on this feeling</span>}
              </p>
              <blockquote className="font-display text-[1.05rem] leading-[1.5] text-charcoal">“{r.content}”</blockquote>
              {r.description && <p className="font-body text-[0.82rem] text-softink mt-2 italic">Reporter says: “{r.description}”</p>}
              <p className="font-body text-[0.72rem] text-faint mt-2">Feeling status: {r.feeling_status} · reported {fmt(r.created_at)}</p>
              <div className="mt-4 pt-3.5 border-t border-linec/70 flex flex-wrap gap-2">
                <Btn kind="ok" onClick={() => act(async () => {
                  await adminApi.resolveReport(r.id, 'DISMISSED', 'Content is fine')
                }, 'Report dismissed — content stays')}>
                  <ShieldCheck size={14} aria-hidden="true" /> Content is fine
                </Btn>
                <Btn kind="bad" onClick={() => act(async () => {
                  await adminApi.setFeelingStatus(r.feeling_id, 'REMOVED', 'Removed after report')
                  await adminApi.resolveReport(r.id, 'RESOLVED', 'Content removed')
                }, 'Content removed, report resolved')}>
                  <Trash2 size={14} aria-hidden="true" /> Remove content
                </Btn>
                <Btn onClick={() => act(() => adminApi.resolveReport(r.id, 'RESOLVED', 'Handled'), 'Marked resolved')}>
                  <Check size={14} aria-hidden="true" /> Mark resolved
                </Btn>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map(f => (
            <article key={f.id} className="rounded-2xl bg-card border border-linec p-5 sm:p-6">
              {f.title && <p className="font-body text-[0.72rem] tracking-[0.14em] uppercase text-gold mb-1">{f.title}</p>}
              <blockquote className="font-display text-[1.05rem] leading-[1.5] text-charcoal whitespace-pre-line">“{f.content}”</blockquote>
              <p className="font-body text-[0.72rem] text-faint mt-2 flex flex-wrap gap-x-2.5 gap-y-1">
                <span className="text-rose">{f.category}</span>
                {f.visibility && <span>{f.visibility.toLowerCase()}</span>}
                <span>status: {f.status}</span>
                {f.moderation_score != null && <span className="tabular-nums">risk {Number(f.moderation_score).toFixed(2)}</span>}
                {f.moderation_reason && <span>({f.moderation_reason})</span>}
                {f.report_count > 0 && <span className="text-rosedeep">🚩 {f.report_count} report{f.report_count > 1 ? 's' : ''}</span>}
                <span>{fmt(f.created_at)}</span>
              </p>
              <div className="mt-4 pt-3.5 border-t border-linec/70 flex flex-wrap gap-2">
                {tab === 'flagged' ? (
                  <>
                    <Btn kind="ok" onClick={() => act(() => adminApi.setFeelingStatus(f.id, 'PUBLISHED', 'Reviewed — kept'), 'Kept — visible on the wall ✨')}>
                      <Check size={14} aria-hidden="true" /> Keep it
                    </Btn>
                    <Btn kind="bad" onClick={() => act(() => adminApi.setFeelingStatus(f.id, 'REMOVED', 'Reviewed — removed'), 'Removed')}>
                      <Trash2 size={14} aria-hidden="true" /> Remove
                    </Btn>
                    <Btn onClick={() => act(() => adminApi.setFeelingStatus(f.id, 'ARCHIVED', 'Archived'), 'Archived')}>
                      <Archive size={14} aria-hidden="true" /> Archive
                    </Btn>
                  </>
                ) : (
                  <>
                    <Btn kind="ok" onClick={() => act(() => adminApi.setFeelingStatus(f.id, 'PUBLISHED', 'Restored'), 'Restored to the wall ✨')}>
                      <ArchiveRestore size={14} aria-hidden="true" /> Restore
                    </Btn>
                    {f.status !== 'ARCHIVED' && (
                      <Btn onClick={() => act(() => adminApi.setFeelingStatus(f.id, 'ARCHIVED', 'Archived'), 'Archived')}>
                        <Archive size={14} aria-hidden="true" /> Archive
                      </Btn>
                    )}
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function Btn({ children, onClick, kind }) {
  const cls = kind === 'ok'
    ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
    : kind === 'bad'
      ? 'border-rose/40 text-rosedeep hover:bg-roseveil'
      : 'border-linec text-softink hover:border-rose/50'
  return (
    <button onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[0.82rem] font-body transition-colors ${cls}`}>
      {children}
    </button>
  )
}

function SourceTag({ source }) {
  const map = {
    AUTOMATED: 'text-lavender', USER_REPORT: 'text-rosedeep', ADMIN: 'text-gold', SYSTEM: 'text-faint',
  }
  return <span className={`text-[0.68rem] tracking-wider uppercase ${map[source] ?? 'text-faint'}`}>{source}</span>
}
