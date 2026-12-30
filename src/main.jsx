import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './styles/index.css'
import './styles/theme.css'
import './styles/auth.css'
import { ErrorBoundary } from './components/ErrorBoundary'
import { validateEnvironment } from './config/env-validation'

// Validate environment variables at startup
const envValidation = validateEnvironment();
if (envValidation.valid) {
  console.log('✅ Environment configuration validated');
}

const publicPaths = ['/', '/faq', '/terms', '/privacy', '/privacy-policy', '/articles/weekly-competitive-intelligence-report', '/articles/monitor-competitor-website-changes-2027', '/admin', '/admin/login'];
const publicPage = publicPaths.includes(window.location.pathname.replace(/\/$/, '') || '/');
// Keep each dynamic import in its own loader so Vite attaches the correct CSS dependencies.
const PublicApplication = lazy(() => import('./PublicApp.jsx'));
const MonitoringApplication = lazy(() => import('./App.jsx'));
const Application = publicPage ? PublicApplication : MonitoringApplication;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <Suspense fallback={<div role="status" style={{ padding: '3rem', textAlign: 'center', fontFamily: 'system-ui' }}>Loading Workside Signals…</div>}>
        <Application />
      </Suspense>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--app-surface)',
            color: 'var(--app-text)',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          },
          success: {
            iconTheme: {
              primary: '#059669',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#dc2626',
              secondary: '#fff',
            },
          },
        }}
      />
    </ErrorBoundary>
  </StrictMode>,
)
