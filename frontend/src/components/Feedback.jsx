export function Alert({ kind = 'error', children }) {
  if (!children) return null
  const style = kind === 'error' ? 'border-red-300 bg-red-50 text-red-800' : 'border-emerald-300 bg-emerald-50 text-emerald-900'
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${style}`}>
      {children}
    </div>
  )
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex justify-center py-16" aria-label={label} role="progressbar">
      <span className="size-9 animate-spin rounded-full border-4 border-ink/15 border-t-ink" />
    </div>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-ink/20 px-6 py-14 text-center">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="mt-2 text-ink/70">{children}</div>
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
