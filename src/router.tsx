import { createBrowserRouter } from 'react-router'
import { Layout } from '@/components/Layout'
import { BookDetailPage } from '@/pages/BookDetailPage'
import { CatalogPage } from '@/pages/CatalogPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CheckoutsPage } from '@/pages/CheckoutsPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StudentDetailPage } from '@/pages/StudentDetailPage'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'books', element: <CatalogPage /> },
        { path: 'books/:bookId', element: <BookDetailPage /> },
        { path: 'checkouts', element: <CheckoutsPage /> },
        { path: 'students/:studentId', element: <StudentDetailPage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
