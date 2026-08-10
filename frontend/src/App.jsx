import { Routes, Route } from 'react-router-dom'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import DashboardPage from './components/DashboardPage'
import AuditPage from './components/AuditPage'
import PasswordResetRequestPage from './components/PasswordResetRequestPage'
import PasswordResetConfirmPage from './components/PasswordResetConfirmPage'
import NotificationCenter from './components/NotificationCenter'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NotificationCenter />
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/password-reset" element={<PublicRoute><PasswordResetRequestPage /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><PasswordResetConfirmPage /></PublicRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/audit-logs" element={<ProtectedRoute><AuditPage /></ProtectedRoute>} />
        <Route path="*" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      </Routes>
    </div>
  )
}

export default App
