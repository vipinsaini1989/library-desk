// Fake API: adds a delay, and fails when the URL has ?simulateError.

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 600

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
