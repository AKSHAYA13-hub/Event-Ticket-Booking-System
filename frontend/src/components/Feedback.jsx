export function Alert({ kind = 'error', children }) {
  if (!children) return null
  const style = kind === 'error'
    ? 'border-red-400/40 bg-red-500/10 text-red-200'
    : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`animate-pop rounded-xl border px-4 py-3 text-sm ${style}`}>
      {children}
    </div>
  )
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex justify-center py-20" aria-label={label} role="progressbar">
      <span className="size-10 animate-spin rounded-full border-4 border-white/10 border-t-sun" />
    </div>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.03] px-6 py-16 text-center">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="mt-2 text-muted">{children}</div>
    </div>
  )
}

/** Spinner, error with retry, or the content once data has arrived. */
export function AsyncContent({ state, children }) {
  if (state.loading) return <Spinner />
  if (state.error) {
    return (
      <div className="space-y-3">
        <Alert>{state.error}</Alert>
        <button className="btn-secondary" onClick={state.reload}>Try again</button>
      </div>
    )
  }
  return children(state.data)
}
