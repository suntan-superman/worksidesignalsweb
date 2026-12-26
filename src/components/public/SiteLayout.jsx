import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COPYRIGHT } from '../../config/appInfo';
import { ThemeToggle } from '../ThemeToggle';
import { BrandMark } from '../BrandMark';
import { openAnalyticsPreferences } from '../../services/analytics';

export function Brand({ light = false }) {
  return <Link className={`site-brand${light ? ' is-light' : ''}`} to="/" aria-label="Workside Signals home"><BrandMark size={38} /><span>Workside<span className="site-brand-sub">Signals</span></span></Link>;
}

export function PageMeta({ title, description, noindex = false, canonicalPath }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${title} | Workside Signals`;
    for (const [name, content] of [['description', description], ['robots', noindex ? 'noindex, nofollow' : 'index, follow']]) {
      let meta = document.querySelector(`meta[name="${name}"]`);
      if (!meta) { meta = document.createElement('meta'); meta.name = name; document.head.append(meta); }
      meta.content = content || '';
    }
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
    canonical.href = `https://worksidesignals.com${canonicalPath || pathname}`;
    window.scrollTo(0, 0);
  }, [title, description, pathname, noindex, canonicalPath]);
  return null;
}

export function SiteLayout({ children }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return <div className="public-site">
    <a className="site-skip" href="#main-content">Skip to content</a>
    <header className="site-header"><div className="site-container site-header-inner"><Brand/><div className="site-header-tools"><ThemeToggle/><button className="site-menu-toggle" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'} <span aria-hidden="true">☰</span></button><nav className={`site-nav${open ? ' is-open' : ''}`} aria-label="Main navigation"><a href="/#platform" onClick={() => setOpen(false)}>Platform</a><a href="/#workflow" onClick={() => setOpen(false)}>How it works</a><Link to="/faq" onClick={() => setOpen(false)} aria-current={pathname === '/faq' ? 'page' : undefined}>FAQs</Link><a className="site-button site-button-small" href="/login">Sign in <span aria-hidden="true">↗</span></a></nav></div></div></header>
    <main id="main-content">{children}</main>
    <footer className="site-footer"><div className="site-container"><div className="site-footer-top"><div><Brand light/><p>Clarity for the people<br/>behind industrial operations.</p></div><div><h2>Explore</h2><Link to="/">Home</Link><Link to="/faq">Frequently asked questions</Link><a href="/login">Application sign in</a></div><div><h2>Workside Software</h2><a href="https://worksidesoftware.com/" target="_blank" rel="noreferrer">About the company ↗</a><a href="https://worksidesoftware.com/contact/" target="_blank" rel="noreferrer">Get in touch ↗</a><Link to="/admin">Admin portal</Link></div></div><div className="site-footer-bottom"><p>{COPYRIGHT.full}</p><div><Link to="/terms">Terms of use</Link><Link to="/privacy">Privacy policy</Link><button type="button" className="site-footer-link" onClick={openAnalyticsPreferences}>Analytics preferences</button></div></div></div></footer>
  </div>;
}
