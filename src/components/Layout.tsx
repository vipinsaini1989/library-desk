import { LibraryBig } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { Toaster } from '@/components/ui/sonner'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/books', label: 'Catalog' },
  { to: '/checkouts', label: 'Checkouts' },
]

export function Layout() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 p-4">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <LibraryBig className="size-6" aria-hidden="true" />
            Library Desk
          </Link>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                isActive ? 'font-medium underline' : 'text-muted-foreground'
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <Outlet />
      </main>
      <Toaster />
    </div>
  )
}
