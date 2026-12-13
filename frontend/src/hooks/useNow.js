import { useEffect, useState } from 'react'

/** Current time, refreshed so buttons disable when an event starts while the page is open. */
export function useNow(interval = 15_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(timer)
  }, [interval])
  return now
}
