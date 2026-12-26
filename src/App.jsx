import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './lib/store'
import Layout from './components/Layout'
import { Empty } from './components/ui'
import Home from './pages/Home'
import Providers from './pages/Providers'
import ProviderDetail from './pages/ProviderDetail'
import Auth from './pages/Auth'
import Bookings from './pages/Bookings'
import ProviderDashboard from './pages/ProviderDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Notifications from './pages/Notifications'

// Route guard. The real permission checks belong in the backend.
function Protected({ role, children }) {
  const { user } = useStore()
  const { pathname } = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />
  if (role && user.role !== role)
    return <div className="page"><Empty text="You do not have access to this page."><Link to="/" className="btn-primary">Go home</Link></Empty></div>
  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="providers" element={<Providers />} />
        <Route path="providers/:id" element={<ProviderDetail />} />
        <Route path="login" element={<Auth key="login" mode="login" />} />
        <Route path="register" element={<Auth key="register" mode="register" />} />
        <Route path="bookings" element={<Protected role="customer"><Bookings /></Protected>} />
        <Route path="provider" element={<Protected role="provider"><ProviderDashboard /></Protected>} />
        <Route path="admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
        <Route path="notifications" element={<Protected><Notifications /></Protected>} />
        <Route path="*" element={<div className="page"><Empty text="Page not found."><Link to="/" className="btn-primary">Go home</Link></Empty></div>} />
      </Route>
    </Routes>
  )
}
