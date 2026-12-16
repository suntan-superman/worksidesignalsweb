import { getFirebaseApp } from '../config/firebase';

export const ANALYTICS_CONSENT_KEY = 'workside-signals-analytics-consent-v1';
export const ANALYTICS_CONSENT_EVENT = 'workside-signals:analytics-consent';
export const ANALYTICS_PREFERENCES_EVENT = 'workside-signals:open-analytics-preferences';

let analyticsPromise;

export function getAnalyticsConsent() {
  try {
    const value = localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function saveAnalyticsConsent(value) {
  if (value !== 'granted' && value !== 'denied') throw new Error('Invalid analytics consent value.');
  try { localStorage.setItem(ANALYTICS_CONSENT_KEY, value); } catch { /* Retain the in-memory choice for this page. */ }
  window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: value }));
}

export function openAnalyticsPreferences() {
  window.dispatchEvent(new Event(ANALYTICS_PREFERENCES_EVENT));
}

export async function initializeConsentedAnalytics() {
  if (getAnalyticsConsent() !== 'granted' || !import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) return null;
  if (!analyticsPromise) {
    analyticsPromise = (async () => {
      const analyticsSdk = await import('firebase/analytics');
      if (!(await analyticsSdk.isSupported())) return null;
      analyticsSdk.setConsent({
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      const analytics = analyticsSdk.initializeAnalytics(getFirebaseApp(), { config: { send_page_view: false } });
      analyticsSdk.setAnalyticsCollectionEnabled(analytics, true);
      return { analytics, logEvent: analyticsSdk.logEvent, setConsent: analyticsSdk.setConsent, setAnalyticsCollectionEnabled: analyticsSdk.setAnalyticsCollectionEnabled };
    })().catch((error) => {
      analyticsPromise = undefined;
      console.warn('Analytics initialization was unavailable.', error?.code ?? error?.name ?? 'unknown');
      return null;
    });
  }
  return analyticsPromise;
}

export async function applyAnalyticsConsent(value) {
  saveAnalyticsConsent(value);
  if (value === 'granted') return initializeConsentedAnalytics();
  if (analyticsPromise) {
    const initialized = await analyticsPromise;
    if (initialized) {
      initialized.setConsent({ analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      initialized.setAnalyticsCollectionEnabled(initialized.analytics, false);
    }
  }
  return null;
}

export async function recordPageView(pathname) {
  const initialized = await initializeConsentedAnalytics();
  if (!initialized) return false;
  initialized.logEvent(initialized.analytics, 'page_view', {
    page_location: window.location.href,
    page_path: pathname,
    page_title: document.title
  });
  return true;
}
