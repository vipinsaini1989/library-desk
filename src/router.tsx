import { createBrowserRouter } from 'react-router'
import { Layout } from '@/components/Layout'
import { BookDetailPage } from '@/pages/BookDetailPage'
import { CatalogPage } from '@/pages/CatalogPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { LoansPage } from '@/pages/LoansPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StudentDetailPage } from '@/pages/StudentDetailPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'books', element: <CatalogPage /> },
      { path: 'books/:bookId', element: <BookDetailPage /> },
      { path: 'loans', element: <LoansPage /> },
      { path: 'students/:studentId', element: <StudentDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
