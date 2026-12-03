import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import HomePage from './pages/public/HomePage';
import FindReportPage from './pages/public/FindReportPage';
import LoginPage from './pages/public/LoginPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ProfilePage from './pages/shared/ProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import HospitalsPage from './pages/admin/HospitalsPage';
import CreateHospitalPage from './pages/admin/CreateHospitalPage';
import HospitalDetailPage from './pages/admin/HospitalDetailPage';
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import AgentsPage from './pages/hospital/AgentsPage';
import AgenciesPage from './pages/hospital/AgenciesPage';
import WorkersPage from './pages/hospital/WorkersPage';
import RegisterWorkerPage from './pages/hospital/RegisterWorkerPage';
import WorkerDetailPage from './pages/hospital/WorkerDetailPage';
import ReportsPage from './pages/hospital/ReportsPage';
import AgencyDashboard from './pages/agency/AgencyDashboard';
import AgencySearchPage from './pages/agency/AgencySearchPage';
import AgencyWorkerDetailPage from './pages/agency/AgencyWorkerDetailPage';
import AgencyReportsPage from './pages/agency/AgencyReportsPage';
import AgentHomePage from './pages/agent/AgentHomePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="find-report" element={<FindReportPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['SUPER_ADMIN']}>
                  <DashboardLayout role="SUPER_ADMIN" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="hospitals" element={<HospitalsPage />} />
              <Route path="hospitals/new" element={<CreateHospitalPage />} />
              <Route path="hospitals/:id" element={<HospitalDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route
              path="/hospital"
              element={
                <ProtectedRoute roles={['HOSPITAL']}>
                  <DashboardLayout role="HOSPITAL" />
                </ProtectedRoute>
              }
            >
              <Route index element={<HospitalDashboard />} />
              <Route path="agents" element={<AgentsPage />} />
              <Route path="agencies" element={<AgenciesPage />} />
              <Route path="workers" element={<WorkersPage />} />
              <Route path="workers/new" element={<RegisterWorkerPage />} />
              <Route path="workers/:id" element={<WorkerDetailPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route
              path="/agency"
              element={
                <ProtectedRoute roles={['AGENCY']}>
                  <DashboardLayout role="AGENCY" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AgencyDashboard />} />
              <Route path="search" element={<AgencySearchPage />} />
              <Route path="workers/:id" element={<AgencyWorkerDetailPage />} />
              <Route path="reports" element={<AgencyReportsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route
              path="/agent"
              element={
                <ProtectedRoute roles={['AGENT']}>
                  <DashboardLayout role="AGENT" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AgentHomePage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
