import { Navigate, Route, BrowserRouter, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import Layout from './components/layout/Layout'
import { Login, Register } from './pages/auth/AuthPages'
import CustomerDashboard from './pages/customer/CustomerDashboard'
import {
  FeedbackList,
  FeedbackForm,
  FeedbackDetail,
} from './pages/customer/FeedbackPages'
import { IssueList, BugForm, IssueDetail } from './pages/customer/IssuePages'
import { FeatureList, FeatureForm, FeatureDetail } from './pages/customer/FeaturePages'
import NotificationsPage from './pages/customer/NotificationsPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import {
  AdminFeedback,
  AdminIssues,
  AdminFeatures,
  AdminUsers,
} from './pages/admin/AdminPages'
import NotFound from './pages/NotFound'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute role="customer" />}>
            <Route element={<Layout />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/customer" element={<CustomerDashboard />} />
              <Route path="/customer/feedback" element={<FeedbackList />} />
              <Route path="/customer/feedback/new" element={<FeedbackForm />} />
              <Route path="/customer/feedback/:id" element={<FeedbackDetail />} />
              <Route path="/customer/issues" element={<IssueList />} />
              <Route path="/customer/issues/new" element={<BugForm />} />
              <Route path="/customer/issues/:id" element={<IssueDetail />} />
              <Route path="/customer/features" element={<FeatureList />} />
              <Route path="/customer/features/new" element={<FeatureForm />} />
              <Route path="/customer/features/:id" element={<FeatureDetail />} />
              <Route path="/customer/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute role="administrator" />}>
            <Route element={<Layout />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/feedback" element={<AdminFeedback />} />
              <Route path="/admin/issues" element={<AdminIssues />} />
              <Route path="/admin/features" element={<AdminFeatures />} />
              <Route path="/admin/users" element={<AdminUsers />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
