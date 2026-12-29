import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { IncidentProvider } from './context/IncidentContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SafetyGuidePage } from './pages/SafetyGuidePage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Citizen Pages
import { CitizenDashboardPage } from './pages/citizen/CitizenDashboardPage';
import { SosReportPage } from './pages/citizen/SosReportPage';
import { MyReportsPage } from './pages/citizen/MyReportsPage';
import { ProfilePage } from './pages/citizen/ProfilePage';

// Responder Pages
import { ResponderDashboardPage } from './pages/responder/ResponderDashboardPage';
import { IncidentManagementPage } from './pages/responder/IncidentManagementPage';
import { IncidentMapPage } from './pages/responder/IncidentMapPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <IncidentProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/safety" element={<SafetyGuidePage />} />
              <Route path="/about" element={<AboutPage />} />

              {/* Citizen Protected Routes */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['citizen', 'responder']}>
                    <DashboardLayout variant="citizen" />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<CitizenDashboardPage />} />
                <Route path="/sos" element={<SosReportPage />} />
                <Route path="/my-reports" element={<MyReportsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              {/* Responder Protected Routes (strictly role = 'responder') */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['responder']}>
                    <DashboardLayout variant="responder" />
                  </ProtectedRoute>
                }
              >
                <Route path="/responder" element={<ResponderDashboardPage />} />
                <Route path="/responder/incidents" element={<IncidentManagementPage />} />
                <Route path="/responder/map" element={<IncidentMapPage />} />
              </Route>

              {/* Convenience redirects */}
              <Route path="/command" element={<Navigate to="/responder" replace />} />
              <Route path="/report" element={<Navigate to="/sos" replace />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </IncidentProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
