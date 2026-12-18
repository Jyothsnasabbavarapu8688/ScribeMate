import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import './locales/i18n';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import AccessibilityPanel from './components/accessibility/AccessibilityPanel';
import AccessibilityTrigger from './components/accessibility/AccessibilityTrigger';
import ProtectedRoute from './routes/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import InfoPage from './pages/InfoPage';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  EmailVerificationPage,
  CompleteProfilePage,
} from './features/auth/AuthPages';
import BeneficiaryDashboard from './features/beneficiary/BeneficiaryDashboard';
import VolunteerDashboard from './features/volunteer/VolunteerDashboard';
import CaregiverDashboard from './features/caregiver/CaregiverDashboard';
import AdminDashboard from './features/admin/AdminDashboard';

function AppShell() {
  const { t } = useTranslation();
  const { settings } = useAccessibility();

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
      <a href="#main-content" className="skip-link">
        {t('accessibility.skipToContent')}
      </a>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/accessibility-statement" element={<InfoPage pageKey="accessibility" />} />
        <Route path="/privacy" element={<InfoPage pageKey="privacy" />} />
        <Route path="/terms" element={<InfoPage pageKey="terms" />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
        <Route path="/complete-profile" element={<CompleteProfilePage />} />

        <Route
          path="/dashboard/beneficiary"
          element={
            <ProtectedRoute allowedRoles={['beneficiary']}>
              <BeneficiaryDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/volunteer"
          element={
            <ProtectedRoute allowedRoles={['volunteer']}>
              <VolunteerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/caregiver"
          element={
            <ProtectedRoute allowedRoles={['caregiver']}>
              <CaregiverDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AccessibilityTrigger variant="floating" />
      <AccessibilityPanel />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AccessibilityProvider>
        <AuthProvider>
          <AppDataProvider>
            <AppShell />
          </AppDataProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </BrowserRouter>
  );
}
