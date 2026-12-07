# Library Desk

A small circulation desk app for a school librarian. Find a book, check it out to a student for 15 days, follow up with parents on WhatsApp when it's due or overdue, and collect the ₹5/day late fine when it comes back.

Live: https://vipinsaini1989.github.io/library-desk/

## Running it

```bash
npm install
npm run dev          # http://localhost:5173
npm run test:run     # unit + component tests
npm run build        # typecheck + production build
npm run lint         # oxlint
npm run format       # prettier
```

Built and tested with Node 24.

## What it does

- **Dashboard** (`/`) – what needs attention today: overdue, due today, due tomorrow and unpaid fines. Each card opens the matching list. The five most overdue books are listed with a WhatsApp button.
- **Catalog** (`/books`) – search by title or author (typo tolerant) or by book ID like `B012`, and filter by subject. Search and filter live in the URL, so a filtered view can be shared or reloaded.
- **Book** (`/books/:id`) – cover, details, copies available and who has the other copies. Check out opens a dialog to pick the student. A student can't take a second copy of a book they already have, and the button is disabled when no copies are left.
- **Checkouts** (`/checkouts`) – tabs for Overdue, Due today, Due tomorrow, All checked out and Fines due. From a row you can message the parent, return the book, or mark a fine as paid.
- **Student** (`/students/:id`) – parent contact, books they have now, history, and how much they owe.

### Returns and fines

Fine is `days late × ₹5`. It keeps growing while the book is out and stops on the day it's returned. On return the librarian picks **Collect now** or **Collect later**. "Later" moves it to the Fines due tab until it's marked paid.

### WhatsApp reminders

No WhatsApp API, just a `wa.me/<parent phone>?text=...` link that opens WhatsApp with the message already written. The message changes depending on whether the book is due tomorrow, due today or overdue (with the fine so far). The librarian still presses send, which felt right for messages going to parents.

## How it's built

Vite, React 19, TypeScript, Tailwind v4, shadcn/ui, React Router, Zustand, Fuse.js, Vitest + Testing Library.

```
src/
  api/          fake API over local JSON (books, students)
  data/         books, students, seed checkouts
  store/        checkouts in Zustand, saved to localStorage
  lib/          circulation rules, dates, search (plain functions, no React)
  config/       library rules: 15 days, ₹5/day, remind 1 day before
  hooks/        useRequest – loading / error / retry
  components/   app components + shadcn ui/
  pages/        one file per route, tests next to them
```

### Decisions

- **Books and students come through a fake API**, checkouts live in a local store. Books and students are reference data the librarian doesn't edit, so they are fetched with a 600ms delay to make loading and error states real. Checkouts are what the librarian changes all day, so they sit in Zustand and persist to localStorage.
- **Seed checkouts are relative to today.** They're stored as "checked out N days ago", so whenever you open the app there's something overdue, due today and due tomorrow to look at.
- **All the rules are pure functions** in `lib/circulation.ts` (due status, days late, fine, reminder text). Pages only call them, which makes them easy to test and easy to change.
- **Fines are computed, not stored.** Only `returnedAt` and `finePaid` are saved. The amount is always derived from the dates, so it can't get out of sync.
- **Dates are `YYYY-MM-DD` strings.** The library thinks in days, not times, and this avoids timezone surprises around midnight.
- **Fuse.js for search** with a strict threshold (0.2), weighting title over author. Looser settings started matching unrelated books ("fire" → "Freedom"). Anything that looks like an ID skips fuzzy search and does a prefix match.
- **UI is mostly stock shadcn.** Very little custom styling on purpose.

### Trying error states

Add `?simulateError` to any URL (e.g. `/books?simulateError`) and the fake API returns a 500. You'll see the error message with a Try again button. An unknown ID like `/books/B999` or `/students/S999` shows a not-found message.

To reset the data, clear the `library-checkouts` key in localStorage.

## Tests

Logic is tested directly (dates, due status, fines, reminder messages, search, store). Pages are tested the way a librarian would use them: check out a book and see availability drop, return an overdue book and see it move to Fines due, mark a fine as paid, open the WhatsApp link.

## Tradeoffs and what I'd do next

- Data is per browser. A real version needs a backend so more than one desk sees the same checkouts.
- No login. Anyone with the page can return books or clear fines.
- No way to renew a checkout or edit a due date.
- Students are only reachable through their checkouts. A student list with search would help at the desk.
- Barcode scanning for book IDs would make checkout much faster.
