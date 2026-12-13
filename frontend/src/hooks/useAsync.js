import { useEffect, useState } from 'react'
import { errorMessage } from '../api/client'

/** Runs `load` whenever `key` changes and tracks loading and error state. */
export function useAsync(load, key = '') {
  const [state, setState] = useState({ data: null, error: '', loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true // ignore answers that arrive after a newer request
    load().then(
      (data) => active && setState({ data, error: '', loading: false }),
      (error) => active && setState({ data: null, error: errorMessage(error), loading: false }),
    )
    return () => { active = false }
    // `load` is recreated on every render, so `key` decides when to run again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  const reload = () => setVersion((current) => current + 1)
  return { ...state, reload }
}
