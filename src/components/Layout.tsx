import { NavLink, Outlet } from 'react-router'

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
          <span className="font-bold">Library Desk</span>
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
    </div>
  )
}
