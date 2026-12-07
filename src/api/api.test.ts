import { getBook, getBooks } from './books'
import { ApiError } from './client'
import { getStudent, getStudents } from './students'

describe('mock API', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('returns all books and students', async () => {
    expect((await getBooks()).length).toBe(45)
    expect((await getStudents()).length).toBe(15)
  })

  it('returns a single record by id', async () => {
    expect((await getBook('B031')).title).toBe('Wings of Fire')
    expect((await getStudent('S001')).name).toBe('Aarav Sharma')
  })

  it('rejects with 404 for an unknown id', async () => {
    await expect(getBook('NOPE')).rejects.toMatchObject({ status: 404 })
  })

  it('rejects with 500 when ?simulateError is in the URL', async () => {
    window.history.replaceState(null, '', '/?simulateError')
    const error = await getBooks().catch((e) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(500)
  })
})
