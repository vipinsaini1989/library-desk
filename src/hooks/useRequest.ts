import { useEffect, useState } from 'react'

// `load` must be stable (useCallback), otherwise it refetches every render.
export function useRequest<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<Error>()
  const [isLoading, setIsLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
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
