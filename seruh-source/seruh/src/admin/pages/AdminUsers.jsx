import { useCallback, useEffect, useState } from 'react'
import { UserX, UserCheck, ShieldCheck } from 'lucide-react'
import { adminApi } from '../adminApi'
import { useUi } from '../../context/UiContext'
import { RowSkeleton } from '../../components/Skeleton'

function fmt(iso) {
  if (!iso) return '—'
  try { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return '—' }
}

export default function AdminUsers() {
  const { showToast } = useUi()
  const [users, setUsers] = useState(null)
  const [tick, setTick] = useState(0)

  const load = useCallback(() => {
    adminApi.listUsers(0).then(setUsers).catch(() => { setUsers([]); showToast('Something went wrong. Please refresh.') })
  }, [showToast])

  useEffect(() => { load() }, [load, tick])

  const setStatus = async (u, status) => {
    try {
      await adminApi.setUserStatus(u.user_id, status)
      showToast(status === 'DISABLED' ? 'User suspended' : 'User restored')
      setTick(t => t + 1)
    } catch (e) {
      showToast(String(e?.message || '').includes('admin') ? 'Admins can’t be suspended.' : 'Something went wrong. Please try again.')
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-charcoal mb-2">Users</h1>
      <p className="font-body text-softink text-[0.92rem] mb-7">
        The people of SeRuh. Suspending a user stops them from publishing; it never deletes their data.
      </p>

      {!users ? <RowSkeleton rows={5} /> : users.length === 0 ? (
        <p className="font-body text-softink py-10 text-center">No registered members yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-linec bg-card">
          <table className="w-full font-body text-[0.85rem]">
            <thead>
              <tr className="text-left text-softink border-b border-linec">
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-3 py-3 font-medium">Joined</th>
                <th className="px-3 py-3 font-medium">Last login</th>
                <th className="px-3 py-3 font-medium text-right">Feelings</th>
                <th className="px-3 py-3 font-medium text-right">Likes</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.user_id} className="border-b border-linec/60 last:border-0">
                  <td className="px-5 py-3">
                    <span className="text-charcoal font-medium flex items-center gap-1.5">
                      {u.name || '—'}
                      {u.is_admin && <ShieldCheck size={13} className="text-gold" aria-label="Admin" />}
                    </span>
                    <span className="text-faint text-[0.78rem]">{u.email}</span>
                  </td>
                  <td className="px-3 py-3 text-softink whitespace-nowrap">{fmt(u.created_at)}</td>
                  <td className="px-3 py-3 text-softink whitespace-nowrap">{fmt(u.last_login_at)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-charcoal">{u.feelings}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-charcoal">{u.likes}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-[0.68rem] ${
                      u.status === 'ACTIVE' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-rosedeep bg-roseveil border-rose/30'
                    }`}>{u.status}</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {u.is_admin ? (
                      <span className="text-faint text-[0.78rem]">—</span>
                    ) : u.status === 'ACTIVE' ? (
                      <button onClick={() => setStatus(u, 'DISABLED')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose/40 px-3.5 py-1.5 text-[0.78rem] text-rosedeep hover:bg-roseveil transition-colors">
                        <UserX size={13} aria-hidden="true" /> Suspend
                      </button>
                    ) : (
                      <button onClick={() => setStatus(u, 'ACTIVE')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 px-3.5 py-1.5 text-[0.78rem] text-emerald-700 hover:bg-emerald-50 transition-colors">
                        <UserCheck size={13} aria-hidden="true" /> Restore
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
