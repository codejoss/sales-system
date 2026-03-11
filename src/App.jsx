import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { OperatorProvider, useOperator } from '@/store/operatorContext'
import { Toaster } from '@/components/ui/toast'
import AppLayout from '@/components/layout/AppLayout'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import NewOrderPage from '@/pages/NewOrderPage'
import OrdersPage from '@/pages/OrdersPage'
import OrderDetailPage from '@/pages/OrderDetailPage'
import CustomersPage from '@/pages/CustomersPage'
import InvoicesPage from '@/pages/InvoicesPage'
import CatalogPage from '@/pages/CatalogPage'
import AdminPage from '@/pages/AdminPage'

function ProtectedRoute({ children }) {
  const { operator } = useOperator()
  if (!operator) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="nueva-orden" element={<NewOrderPage />} />
        <Route path="ordenes" element={<OrdersPage />} />
        <Route path="ordenes/:id" element={<OrderDetailPage />} />
        <Route path="clientes" element={<CustomersPage />} />
        <Route path="facturas" element={<InvoicesPage />} />
        <Route path="catalogo" element={<CatalogPage />} />
        <Route path="administracion" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <OperatorProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster />
      </BrowserRouter>
    </OperatorProvider>
  )
}
