import { useEffect, useState } from 'react';
import { Route, BrowserRouter, Routes, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/layout/Sidebar';
import TopNavbar from '@/components/layout/TopNavbar';
import HealthcareAssistant from '@/components/chatbot/HealthcareAssistant';
import Dashboard from '@/pages/Dashboard';
import PatientAnalytics from '@/pages/PatientAnalytics';
import RiskPrediction from '@/pages/RiskPrediction';
import TriageQueue from '@/pages/TriageQueue';
import TrustScore from '@/pages/TrustScore';
import ShadowAlerts from '@/pages/ShadowAlerts';
import Carebridge from '@/pages/Carebridge';
import ExplainableAI from '@/pages/ExplainableAI';
import Settings from '@/pages/Settings';
import AuthPage from '@/pages/AuthPage';
import DoctorPortal from '@/pages/DoctorPortal';
import PatientPortal from '@/pages/PatientPortal';
import { Loader2 } from 'lucide-react';

function ProtectedPortal({ kind }: { kind: 'doctor' | 'patient' }) {
  const { profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-teal-500" />
      </div>
    );
  }
  if (!profile) return <Navigate to="/signin" replace />;
  if (profile.role !== kind) {
    return <Navigate to={profile.role === 'doctor' ? '/doctor' : '/patient'} replace />;
  }
  return kind === 'doctor' ? <DoctorPortal /> : <PatientPortal />;
}

function Shell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();
  const { profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isPatient = profile?.role === 'patient';
  const patientAllowed = !isPatient || location.pathname.startsWith('/patient') || location.pathname.startsWith('/signin');

  useEffect(() => {
    if (isPatient && !patientAllowed) navigate('/patient', { replace: true });
  }, [isPatient, patientAllowed, navigate, location.pathname]);

  return (
    <div className="min-h-screen bg-slate-100">
      {patientAllowed && (
        <Sidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onCloseMobile={() => setMobileOpen(false)}
        />
      )}
      <div className={`flex min-h-screen flex-col transition-[padding] duration-300 ${patientAllowed && (collapsed ? 'lg:pl-[76px]' : 'lg:pl-64')}`}>
        <TopNavbar onOpenMobileSidebar={patientAllowed ? () => setMobileOpen(true) : undefined} />
        <main className="flex-1 px-4 py-6 sm:px-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analytics" element={<PatientAnalytics />} />
            <Route path="/prediction" element={<RiskPrediction />} />
            <Route path="/triage" element={<TriageQueue />} />
            <Route path="/trust" element={<TrustScore />} />
            <Route path="/alerts" element={<ShadowAlerts />} />
            <Route path="/carebridge" element={<Carebridge />} />
            <Route path="/xai" element={<ExplainableAI />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/signin" element={<AuthPage />} />
            <Route path="/doctor" element={<ProtectedPortal kind="doctor" />} />
            <Route path="/patient" element={<ProtectedPortal kind="patient" />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </main>
        <footer className="border-t border-slate-200 px-4 py-4 text-center text-[11px] text-slate-400 sm:px-6">
          {t.footer}
        </footer>
      </div>
      <HealthcareAssistant />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
