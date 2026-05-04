import { useState, useCallback, useRef } from 'react'

const isNetworkError = (err) =>
  !err?.response && (err?.code === 'NETWORK_ERROR' || err?.message?.includes('Network') || err?.message?.includes('fetch'))

export function useApi(apiFn, { retries = 2, retryDelay = 800 } = {}) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)
  const mountedRef            = useRef(true)

  const execute = useCallback(
    async (...args) => {
      setLoading(true)
      setError(null)
      let lastErr
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const result = await apiFn(...args)
          if (mountedRef.current) {
            setData(result)
            setLoading(false)
          }
          return result
        } catch (err) {
          lastErr = err
          const shouldRetry = attempt < retries && isNetworkError(err)
          if (shouldRetry) {
            await new Promise(r => setTimeout(r, retryDelay * (attempt + 1)))
          } else {
            break
          }
        }
      }
      if (mountedRef.current) {
        const msg = isNetworkError(lastErr)
          ? 'Network error — please check your connection and try again'
          : (lastErr?.message ?? 'Request failed')
        setError(msg)
        setLoading(false)
      }
      throw lastErr
    },
    [apiFn, retries, retryDelay]
  )

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setLoading(false)
  }, [])

  return { data, loading, error, execute, reset }
}
