import { addDays, daysBetween, formatDate, parseISODate, toISODate } from './dates'

describe('dates', () => {
  it('round-trips a date string', () => {
    expect(toISODate(parseISODate('2026-03-09'))).toBe('2026-03-09')
  })

  it('adds days across month and year ends', () => {
    expect(addDays('2026-01-30', 3)).toBe('2026-02-02')
    expect(addDays('2026-12-25', 15)).toBe('2027-01-09')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('counts days between two dates', () => {
    expect(daysBetween('2026-12-01', '2026-12-16')).toBe(15)
    expect(daysBetween('2026-12-16', '2026-12-01')).toBe(-15)
    expect(daysBetween('2026-12-01', '2026-12-01')).toBe(0)
  })

  it('formats a date for display', () => {
    expect(formatDate('2026-12-07')).toBe('7 Dec 2026')
  })
})
