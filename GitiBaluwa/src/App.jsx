import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ProtectedRoute, RoleRoute } from './router/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import './styles/components.css'

// Lazy-loaded pages
const HomePage            = lazy(() => import('./pages/HomePage'))
const LoginPage           = lazy(() => import('./pages/LoginPage'))
const RegisterPage        = lazy(() => import('./pages/RegisterPage'))
const MaterialsPage       = lazy(() => import('./pages/MaterialsPage'))
const MaterialDetailPage  = lazy(() => import('./pages/MaterialDetailPage'))
const VehiclesPage        = lazy(() => import('./pages/VehiclesPage'))
const VehicleDetailPage   = lazy(() => import('./pages/VehicleDetailPage'))
const CustomerDashboard   = lazy(() => import('./pages/CustomerDashboardPage'))
const CartPage            = lazy(() => import('./pages/CartPage'))
const OrderHistoryPage    = lazy(() => import('./pages/OrderHistoryPage'))
const OrderDetailPage     = lazy(() => import('./pages/OrderDetailPage'))
const CheckoutPage         = lazy(() => import('./pages/CheckoutPage'))
const VendorsPage          = lazy(() => import('./pages/VendorsPage'))
const VendorDashboard      = lazy(() => import('./pages/VendorDashboardPage'))
const AdminDashboard       = lazy(() => import('./pages/AdminDashboardPage'))

const LoadingFallback = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: 'calc(100vh - 64px)',
    color: 'var(--color-copper)',
    fontFamily: 'var(--font-data)',
    fontSize: '13px',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  }}>
    Loading...
  </div>
)

const HomeEntry = () => {
  const { user, loading } = useAuth()
  if (loading && localStorage.getItem('token')) return <LoadingFallback />
  if (user?.role === 'vendor') return <Navigate to="/vendor/dashboard" replace />
  if (user?.role === 'admin' || user?.role === 'superadmin') return <Navigate to="/admin/dashboard" replace />
  return <HomePage />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Suspense fallback={<LoadingFallback />}>
                <Routes>
                  {/* Public / Role-aware Home */}
                  <Route path="/"              element={<HomeEntry />} />
                  <Route path="/login"         element={<LoginPage />} />
                  <Route path="/register"      element={<RegisterPage />} />
                  <Route path="/materials"     element={<MaterialsPage />} />
                  <Route path="/materials/:id" element={<MaterialDetailPage />} />
                  <Route path="/vehicles"      element={<VehiclesPage />} />
                  <Route path="/vehicles/:id"  element={<VehicleDetailPage />} />
                  <Route path="/vendors"       element={<VendorsPage />} />

                  {/* Customer */}
                  <Route path="/dashboard" element={
                    <ProtectedRoute><CustomerDashboard /></ProtectedRoute>
                  } />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={
                    <ProtectedRoute><CheckoutPage /></ProtectedRoute>
                  } />
                  <Route path="/orders" element={
                    <ProtectedRoute><OrderHistoryPage /></ProtectedRoute>
                  } />
                  <Route path="/orders/:id" element={
                    <ProtectedRoute><OrderDetailPage /></ProtectedRoute>
                  } />

                  {/* Vendor */}
                  <Route path="/vendor/dashboard" element={
                    <RoleRoute role="vendor"><VendorDashboard /></RoleRoute>
                  } />

                  {/* Admin */}
                  <Route path="/admin/dashboard" element={
                    <RoleRoute role={['admin','superadmin']}><AdminDashboard /></RoleRoute>
                  } />

                  {/* 404 fallback */}
                  <Route path="*" element={
                    <div style={{
                      display:'flex', flexDirection:'column',
                      alignItems:'center', justifyContent:'center',
                      height:'calc(100vh - 128px)', gap:'16px',
                    }}>
                      <span style={{fontFamily:'var(--font-display)',fontSize:'120px',color:'var(--color-surface-3)',lineHeight:1}}>404</span>
                      <span style={{color:'var(--color-mist)',fontFamily:'var(--font-data)'}}>PAGE NOT FOUND</span>
                      <a href="/" className="btn btn-primary">GO HOME →</a>
                    </div>
                  } />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
