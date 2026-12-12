import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs an async API function and tracks { data, loading, error }.
 * Wrap `fetcher` in useCallback: it runs again whenever the fetcher identity changes
 * (e.g. when filters change). Responses from older calls are ignored, so fast filter
 * changes never show stale data.
 */
export function useApi(fetcher, { immediate = true, initialData = null } = {}) {
  // `source` is the fetcher whose result is in `data`; while it differs from the
  // current fetcher, a load is in progress. Deriving `loading` this way avoids
  // setting state synchronously inside the effect.
  const [state, setState] = useState({ source: null, data: initialData, error: null })
  const [manualLoading, setManualLoading] = useState(false)
  const callId = useRef(0)

  const run = useCallback((fn) => {
    const id = ++callId.current
    return fn().then(
      (data) => {
        if (id === callId.current) setState({ source: fn, data, error: null })
        return data
      },
      (error) => {
        if (id === callId.current) setState((s) => ({ source: fn, data: s.data, error }))
        return undefined
      },
    )
  }, [])

  useEffect(() => {
    if (immediate) run(fetcher)
  }, [fetcher, immediate, run])

  const reload = useCallback(async () => {
    setManualLoading(true)
    try {
      return await run(fetcher)
    } finally {
      setManualLoading(false)
    }
  }, [fetcher, run])

  const setData = useCallback(
    (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    [],
  )

  const loading = manualLoading || (immediate && state.source !== fetcher)
  return { data: state.data, setData, loading, error: state.source === fetcher ? state.error : null, reload }
}
