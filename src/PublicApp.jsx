import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/public/HomePage';
import FaqPage from './pages/public/FaqPage';
import LegalPage from './pages/public/LegalPage';
import AdminPortalPage from './pages/public/AdminPortalPage';
import WeeklyCompetitiveIntelligenceReport, { CompetitorWebsiteMonitoring } from './pages/public/WeeklyCompetitiveIntelligenceReport';
import './styles/public.css';
import { AnalyticsConsent } from './components/AnalyticsConsent';

export default function PublicApp() {
  return <BrowserRouter><AnalyticsConsent/><Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/articles/weekly-competitive-intelligence-report" element={<WeeklyCompetitiveIntelligenceReport/>}/>
    <Route path="/articles/monitor-competitor-website-changes-2027" element={<CompetitorWebsiteMonitoring/>}/>
    <Route path="/faq" element={<FaqPage/>}/>
    <Route path="/terms" element={<LegalPage type="terms"/>}/>
    <Route path="/privacy" element={<LegalPage type="privacy"/>}/>
    <Route path="/privacy-policy" element={<Navigate to="/privacy" replace/>}/>
    <Route path="/admin" element={<AdminPortalPage/>}/>
    <Route path="/admin/login" element={<AdminPortalPage/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></BrowserRouter>;
}
