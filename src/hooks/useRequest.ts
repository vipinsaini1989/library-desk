import { useEffect, useState } from 'react'

// Loads data from the API and tracks loading and error states.
// `load` must be stable (wrap it in useCallback) or it will refetch on every render.
export function useRequest<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<Error>()
  const [isLoading, setIsLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false // skip results from an old request
    load()
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch((err: Error) => {
        if (!ignore) setError(err)
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [load, attempt])

  function retry() {
    setIsLoading(true)
    setError(undefined)
    setAttempt((count) => count + 1)
  }

  return { data, error, isLoading, retry }
}
