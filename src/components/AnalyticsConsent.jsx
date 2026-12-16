import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ANALYTICS_CONSENT_EVENT, ANALYTICS_PREFERENCES_EVENT, applyAnalyticsConsent, getAnalyticsConsent, recordPageView } from '../services/analytics';

export function AnalyticsConsent() {
  const location = useLocation();
  const [choice, setChoice] = useState(() => getAnalyticsConsent());
  const [open, setOpen] = useState(() => !getAnalyticsConsent());

  useEffect(() => {
    const show = () => setOpen(true);
    const sync = (event) => { setChoice(event.detail); setOpen(false); };
    window.addEventListener(ANALYTICS_PREFERENCES_EVENT, show);
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync);
    return () => {
      window.removeEventListener(ANALYTICS_PREFERENCES_EVENT, show);
      window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync);
    };
  }, []);

  useEffect(() => {
    if (choice === 'granted') void recordPageView(`${location.pathname}${location.search}`);
  }, [choice, location.pathname, location.search]);

  if (!open) return null;
  const select = async (value) => {
    setChoice(value);
    setOpen(false);
    await applyAnalyticsConsent(value);
  };
  return <section className="analytics-consent" role="dialog" aria-modal="false" aria-label="Analytics preferences">
    <div><strong>Help us improve Workside Signals</strong><p>With your permission, we use Google Analytics to understand website activity. Analytics is off until you accept, and advertising storage remains disabled. See our <Link to="/privacy">privacy policy</Link>.</p></div>
    <div className="analytics-consent-actions"><button type="button" className="site-button site-button-secondary" onClick={() => void select('denied')}>Decline</button><button type="button" className="site-button" onClick={() => void select('granted')}>Accept analytics</button></div>
  </section>;
}
