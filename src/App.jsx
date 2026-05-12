import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { VendorLayout } from './components/layout/VendorLayout'
import { StudentLayout } from './components/layout/StudentLayout'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import VendorOnboard from './pages/onboarding/VendorOnboard'
import StudentOnboard from './pages/onboarding/StudentOnboard'
import VendorOverview from './pages/vendor/Overview'
import VendorPrices from './pages/vendor/Prices'
import VendorOrders from './pages/vendor/Orders'
import StudentHome from './pages/student/Home'
import StudentOrders from './pages/student/Orders'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/onboard/vendor" element={<VendorOnboard />} />
        <Route path="/onboard/student" element={<StudentOnboard />} />
      </Route>
      <Route element={<ProtectedRoute role="vendor" />}>
        <Route path="/vendor" element={<VendorLayout />}>
          <Route index element={<VendorOverview />} />
          <Route path="prices" element={<VendorPrices />} />
          <Route path="orders" element={<VendorOrders />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentHome />} />
          <Route path="orders" element={<StudentOrders />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
