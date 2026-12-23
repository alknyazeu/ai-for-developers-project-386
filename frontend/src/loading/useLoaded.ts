import { useCallback, useEffect, useState } from 'react'

export type Loaded<T> = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; data: T }

/**
 * Reads data when the component appears and again on `reload`. Data that is already on the screen
 * stays there until the new answer comes.
 *
 * `read` must keep its identity between renders: a new function means a new request.
 */
export function useLoaded<T>(read: () => Promise<{ data?: T }>) {
  const [loaded, setLoaded] = useState<Loaded<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let outdated = false
    // The generated client does not reject: without `data` the request has failed.
    void read().then(({ data }) => {
      if (outdated) return
      setLoaded(data === undefined ? { status: 'failed' } : { status: 'ready', data })
    })
    return () => {
      outdated = true
    }
  }, [read, attempt])

  const reload = useCallback(() => {
    setLoaded((current) => (current.status === 'ready' ? current : { status: 'loading' }))
    setAttempt((current) => current + 1)
  }, [])

  return { loaded, reload }
}
