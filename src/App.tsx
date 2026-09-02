/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { ManageQuestions } from './pages/ManageQuestions';
import { ModuleFlow } from './pages/ModuleFlow';
import { ModuleReview } from './pages/ModuleReview';
import { TestHistory } from './pages/TestHistory';
import { SettingsPage } from './pages/Settings';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AssessmentProvider } from './context/AssessmentContext';

export default function App() {
  return (
    <AuthProvider>
      <AssessmentProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              
              {/* Protected Admin Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="manage-questions" element={<ManageQuestions />} />
                <Route path="history" element={<TestHistory />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="modules/:id" element={<ModuleFlow />} />
                <Route path="modules/:id/review" element={<ModuleReview />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AssessmentProvider>
    </AuthProvider>
  );
}
