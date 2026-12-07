// A tiny fake HTTP client. It makes local JSON behave like a real API:
// responses are async, take a little time, and can fail.
// Replacing this file with real `fetch` calls is all a backend would need.

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 600

// Open the app with ?simulateError in the URL to see every error state.
function shouldSimulateError() {
  return new URLSearchParams(window.location.search).has('simulateError')
}

export function mockRequest<T>(getData: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldSimulateError()) {
        const message = 'The server is not responding. Please try again.'
        reject(new ApiError(500, message))
        return
      }
      try {
        resolve(getData())
      } catch (error) {
        reject(error)
      }
    }, DELAY_MS)
  })
}
