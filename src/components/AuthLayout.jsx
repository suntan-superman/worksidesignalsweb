import { COPYRIGHT } from '../config/appInfo';
import { BrandMark } from './BrandMark';
import { ThemeToggle } from './ThemeToggle';

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <main className="auth-container">
        <div className="auth-toolbar">
          <a href="/" className="auth-home"><span aria-hidden="true">←</span> Back to home</a>
          <ThemeToggle compact />
        </div>
        <section className="auth-card" aria-labelledby="auth-title">
          <header className="auth-heading">
            <BrandMark size={42} />
            <div><h1 id="auth-title">{title}</h1><p>{subtitle}</p></div>
          </header>
          <div className="auth-body">{children}</div>
          <footer className="auth-footer">
            <p>© {COPYRIGHT.year} <span className="font-semibold">{COPYRIGHT.company}</span>. All rights reserved.</p>
            <nav aria-label="Legal"><a href="/privacy">Privacy</a><span aria-hidden="true">·</span><a href="/terms">Terms</a></nav>
          </footer>
        </section>
      </main>
    </div>
  );
}
