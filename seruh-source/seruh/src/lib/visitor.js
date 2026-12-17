// Anonymous visitor identity — a random UUID, never tied to any
// personal information. Persisted locally so likes/saves survive
// browser sessions. No account required.

const KEY = 'seruh_visitor_id'

function uuid() {
  if (crypto?.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export function getVisitorId() {
  try {
    let id = localStorage.getItem(KEY)
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      id = uuid()
      localStorage.setItem(KEY, id)
    }
    return id
  } catch {
    // storage unavailable (private mode etc.) — session-only identity
    if (!window.__seruhVisitor) window.__seruhVisitor = uuid()
    return window.__seruhVisitor
  }
}
