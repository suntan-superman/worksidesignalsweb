import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Brand, PageMeta } from '../../components/public/SiteLayout';
import { COPYRIGHT } from '../../config/appInfo';
import { portalRequest } from '../../services/portal-api';
import { ThemeToggle } from '../../components/ThemeToggle';

const EMPTY_FAQ = { question: '', answer: '', category: 'General', status: 'draft', order: 0 };
const EMPTY_TESTIMONIAL = { quote: '', attribution: '', company: '', status: 'draft', order: 0, consentConfirmed: false };

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => { if (!cooldown) return; const timer = setTimeout(() => setCooldown(value => value - 1), 1000); return () => clearTimeout(timer); }, [cooldown]);
  async function request(event) {
    event?.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = await portalRequest('/auth/request', { method: 'POST', body: { email } });
      setChallenge(result.challengeId); setCode(''); setMessage(result.message); setCooldown(60);
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  async function verify(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await portalRequest('/auth/verify', { method: 'POST', body: { email, challengeId: challenge, code } });
      onLogin(result.admin);
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  return <section className="admin-login"><p className="site-eyebrow">WORKSIDE SIGNALS ADMINISTRATION</p><h1>{challenge ? 'Check your email.' : 'Welcome back.'}</h1><p>{challenge ? `Enter the six-digit sign-in code sent to your approved admin email: ${email}` : 'Sign in with your approved admin email. We’ll send you a one-time code.'}</p>{error && <p className="admin-message is-error" role="alert">{error}</p>}{message && <p className="admin-message" role="status">{message}</p>}
    {!challenge ? <form className="admin-form" onSubmit={request}><label>Admin email<input type="email" autoComplete="email" autoFocus required maxLength={254} placeholder="you@company.com" value={email} onChange={event => setEmail(event.target.value)} disabled={busy}/></label><button className="site-button" disabled={busy}>{busy ? 'Sending code…' : 'Email me a sign-in code'} <span aria-hidden="true">↗</span></button></form> : <form className="admin-form" onSubmit={verify}><label>One-time code<input className="admin-otp" autoFocus type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required minLength={6} maxLength={6} placeholder="000000" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} disabled={busy}/></label><button className="site-button" disabled={busy || code.length !== 6}>{busy ? 'Verifying…' : 'Verify and sign in'}</button><div className="admin-form-actions"><button type="button" className="admin-link-button" disabled={busy || cooldown > 0} onClick={request}>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Send a new code'}</button><button type="button" className="admin-link-button" disabled={busy} onClick={() => { setChallenge(''); setCode(''); setError(''); setMessage(''); }}>Use another email</button></div></form>}
    <p className="admin-small" style={{ marginTop: 24 }}>Access is invitation-only. Contact your platform owner if you need an admin account.</p>
  </section>;
}

function ContentManager({ kind, entries, request, reload, notify }) {
  const blank = kind === 'faqs' ? EMPTY_FAQ : EMPTY_TESTIMONIAL;
  const [edit, setEdit] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const isFaq = kind === 'faqs';
  const noun = isFaq ? 'FAQ' : 'testimonial';
  const update = (key, value) => setEdit(current => ({ ...current, [key]: value }));
  async function save(event) {
    event.preventDefault(); setBusy(true);
    try {
      await request(`/content/${kind}/${edit.id || crypto.randomUUID()}`, { method: 'PUT', body: { ...edit, order: Number(edit.order) } });
      setEdit(blank); await reload(); notify(`${isFaq ? 'FAQ' : 'Testimonial'} saved${edit.status === 'published' ? ' and published on the website' : ' as a draft'}.`);
    } catch (error) { notify(error.message, true); } finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try {
      await request(`/content/${kind}/${removing.id}`, { method: 'DELETE', body: { version: removing.version } });
      if (edit.id === removing.id) setEdit(blank);
      setRemoving(null); await reload(); notify(`${isFaq ? 'FAQ' : 'Testimonial'} deleted.`);
    } catch (error) { notify(error.message, true); } finally { setBusy(false); }
  }
  return <div className="admin-columns"><section className="admin-panel"><h2>{isFaq ? 'Frequently asked questions' : 'Testimonials'}</h2><p>{isFaq ? 'Published answers appear on the FAQ page and the homepage.' : 'Publish genuine feedback only when you have permission to share it. Drafts remain private.'} <a className="admin-link-button" href={isFaq ? '/faq' : '/'} target="_blank" rel="noreferrer">View website ↗</a></p>
    {removing && <div className="admin-confirm" role="alert"><strong>Delete this {noun}?</strong><p>This removes it from the website and the content list.</p><div><button className="site-button" disabled={busy} onClick={remove}>Delete {noun}</button><button className="site-button site-button-secondary" disabled={busy} onClick={() => setRemoving(null)}>Cancel</button></div></div>}
    <div className="admin-content-list">{entries.map(item => <article className="admin-content-row" key={item.id}><h3>{isFaq ? item.question : item.quote}</h3><p>{isFaq ? item.answer.slice(0, 160) + (item.answer.length > 160 ? '…' : '') : `${item.attribution}${item.company ? ` · ${item.company}` : ''}`}</p><div className="admin-row-actions"><span className={`admin-pill ${item.status}`}>{item.status}</span><span className="admin-small">Order {item.order}</span><button className="admin-link-button" disabled={busy} onClick={() => { setEdit(item); setRemoving(null); }}>Edit</button><button className="admin-link-button danger" disabled={busy} onClick={() => setRemoving(item)}>Delete</button></div></article>)}{entries.length === 0 && <p className="admin-empty">No {kind} yet. Add your first {noun} using the form.</p>}</div></section>
    <section className="admin-panel"><h2>{edit.id ? `Edit ${noun}` : `Add ${noun}`}</h2><form className="admin-form" onSubmit={save}>{isFaq ? <><label>Question<input required maxLength={240} value={edit.question} onChange={event => update('question', event.target.value)}/></label><label>Answer<textarea required rows={7} maxLength={5000} value={edit.answer} onChange={event => update('answer', event.target.value)}/></label><label>Category<input maxLength={60} value={edit.category} onChange={event => update('category', event.target.value)}/></label></> : <><label>Quote<textarea required rows={6} maxLength={1600} value={edit.quote} onChange={event => update('quote', event.target.value)}/></label><label>Attribution<input required maxLength={160} value={edit.attribution} onChange={event => update('attribution', event.target.value)} placeholder="Name and/or approved attribution"/></label><label>Company or role (optional)<input maxLength={160} value={edit.company} onChange={event => update('company', event.target.value)}/></label></>}
      <label>Display order<input type="number" min={-10000} max={10000} step={1} required value={edit.order} onChange={event => update('order', event.target.value)}/></label><label>Visibility<select value={edit.status} onChange={event => update('status', event.target.value)}><option value="draft">Draft — private</option><option value="published">Published — visible on website</option></select></label>{!isFaq && <label className="admin-check"><input type="checkbox" checked={edit.consentConfirmed} required={edit.status === 'published'} onChange={event => update('consentConfirmed', event.target.checked)}/>I have permission to publish this quote and its attribution.</label>}<div className="admin-form-actions"><button className="site-button" disabled={busy}>{busy ? 'Saving…' : `Save ${noun}`}</button><button type="button" className="site-button site-button-secondary" disabled={busy} onClick={() => setEdit(blank)}>Clear form</button></div></form></section></div>;
}

function UserEditor({ user, admin, tenants, request, onClose, onSaved, notify }) {
  const dialog = useRef(null);
  const [edit, setEdit] = useState({ displayName: user.displayName, email: user.email, role: user.role, tenantId: user.tenantId, disabled: user.disabled });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isOwnerAccount = user.portalRole === 'owner';
  const readOnly = isOwnerAccount || (!admin.isOwner && (user.portalRole || ['tenant-admin', 'super-admin'].includes(user.role)));
  useEffect(() => { dialog.current.showModal(); }, []);
  const update = (key, value) => setEdit(current => ({ ...current, [key]: value }));
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const changes = Object.fromEntries(Object.entries(edit).filter(([key, value]) => value !== user[key]));
      if (Object.keys(changes).length) await request(`/users/${user.uid}`, { method: 'PATCH', body: changes });
      await onSaved(); onClose(); notify('User account updated. Changed access takes effect on the next authenticated request.');
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="admin-site admin-dialog" aria-labelledby="user-dialog-title" onCancel={event => { if (busy) event.preventDefault(); else onClose(); }}><h2 id="user-dialog-title">{readOnly ? 'View user' : 'Edit user'}</h2><p>{isOwnerAccount ? 'The owner identity and access are protected.' : readOnly ? 'Only the owner can change administrator accounts.' : 'Manage profile information and application access.'}</p>{error && <p className="admin-message is-error" role="alert">{error}</p>}<form className="admin-form" onSubmit={save}><fieldset disabled={readOnly || busy} className="admin-form" style={{ marginTop: 0 }}><label>Display name<input maxLength={120} value={edit.displayName} onChange={event => update('displayName', event.target.value)}/></label><label>Email<input type="email" required maxLength={254} disabled={Boolean(user.portalRole)} value={edit.email} onChange={event => update('email', event.target.value)}/></label>{user.portalRole && <p className="admin-small">An administrator’s email is fixed while portal access is active.</p>}<label>Application role<select value={edit.role} onChange={event => update('role', event.target.value)}><option value="" disabled>Portal only — no application role</option><option value="tenant-readonly">Read-only user</option><option value="tenant-user">User</option>{(admin.isOwner || readOnly) && <><option value="tenant-admin">Organization administrator</option><option value="super-admin">Platform administrator</option></>}</select></label><label>Organization<select value={edit.tenantId} onChange={event => update('tenantId', event.target.value)}><option value="" disabled>No organization assigned</option>{tenants.map(tenant => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}</select></label><label className="admin-check"><input type="checkbox" checked={edit.disabled} onChange={event => update('disabled', event.target.checked)}/>Disable account access</label></fieldset><div className="admin-form-actions">{!readOnly && <button className="site-button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>}<button type="button" className="site-button site-button-secondary" disabled={busy} onClick={onClose}>{readOnly ? 'Close' : 'Cancel'}</button></div></form></dialog>;
}

function UsersManager({ admin, request, notify }) {
  const [users, setUsers] = useState([]);
  const [nextPage, setNextPage] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(true);
  const [selected, setSelected] = useState(null);
  const load = useCallback(async (pageToken = '') => {
    setBusy(true);
    try {
      const [result, organizations] = await Promise.all([request(`/users${pageToken ? `?pageToken=${encodeURIComponent(pageToken)}` : ''}`), request('/tenants')]);
      setUsers(current => pageToken ? [...current, ...result.users] : result.users); setNextPage(result.nextPageToken); setTenants(organizations.tenants);
    } catch (error) { notify(error.message, true); } finally { setBusy(false); }
  }, [request, notify]);
  useEffect(() => { load(); }, [load]);
  const filtered = users.filter(user => `${user.email} ${user.displayName} ${user.tenantName} ${user.role}`.toLowerCase().includes(search.toLowerCase()));
  return <section className="admin-panel"><h2>Authorized users</h2><p>View accounts across organizations. Only the owner can grant administrator roles or edit administrator accounts.</p><div className="admin-user-toolbar"><input className="admin-search" type="search" aria-label="Search loaded users" placeholder="Search loaded users by name, email, or organization" value={search} onChange={event => setSearch(event.target.value)}/><span className="admin-small">{users.length} accounts loaded</span><button className="site-button site-button-secondary" onClick={() => load()} disabled={busy}>Refresh</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Account</th><th>Organization</th><th>Access</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map(user => <tr key={user.uid}><td><strong>{user.displayName || 'Unnamed user'}</strong><small>{user.email}</small></td><td>{user.tenantName || user.tenantId || '—'}</td><td>{user.role || 'No application role'}{user.portalRole && <small><span className={`admin-pill ${user.portalRole}`}>Portal {user.portalRole}</span></small>}</td><td><span className={`admin-pill ${user.disabled ? '' : 'active'}`}>{user.disabled ? 'Disabled' : 'Active'}</span></td><td><button className="admin-link-button" onClick={() => setSelected(user)}>View / edit</button></td></tr>)}</tbody></table></div>{busy && <p className="admin-empty" role="status">Loading accounts…</p>}{!busy && filtered.length === 0 && <p className="admin-empty">No matching accounts.</p>}{nextPage && <button className="site-button site-button-secondary" disabled={busy} onClick={() => load(nextPage)}>Load more users</button>}{selected && <UserEditor user={selected} admin={admin} tenants={tenants} request={request} notify={notify} onClose={() => setSelected(null)} onSaved={() => load()}/>}</section>;
}

function AdminsManager({ request, notify }) {
  const [admins, setAdmins] = useState([]);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const load = useCallback(async () => { try { setAdmins((await request('/admins')).admins); } catch (error) { notify(error.message, true); } }, [request, notify]);
  useEffect(() => { load(); }, [load]);
  async function add(event) {
    event.preventDefault(); setBusy(true);
    try { await request('/admins', { method: 'POST', body: { email, displayName } }); setEmail(''); setDisplayName(''); await load(); notify('Admin access granted. This email can now request a sign-in code.'); }
    catch (error) { notify(error.message, true); } finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await request(`/admins/${removing.uid}`, { method: 'DELETE' }); setRemoving(null); await load(); notify('Administrator access removed. Existing admin sessions are no longer valid.'); }
    catch (error) { notify(error.message, true); } finally { setBusy(false); }
  }
  return <div className="admin-columns"><section className="admin-panel"><h2>Administrator access</h2><p>Only admin@worksidesoftware.com can grant or remove admin access. The owner account cannot be removed.</p>{removing && <div className="admin-confirm" role="alert"><strong>Remove access for {removing.email}?</strong><p>Portal access and elevated application roles will be removed. The user account will remain.</p><div><button className="site-button" disabled={busy} onClick={remove}>Remove admin access</button><button className="site-button site-button-secondary" disabled={busy} onClick={() => setRemoving(null)}>Cancel</button></div></div>}<div className="admin-content-list">{admins.map(item => <article className="admin-content-row" key={item.uid}><h3>{item.email}</h3><div className="admin-row-actions"><span className={`admin-pill ${item.role}`}>{item.role}</span>{item.role !== 'owner' && <button className="admin-link-button danger" disabled={busy} onClick={() => setRemoving(item)}>Remove access</button>}</div></article>)}</div></section><section className="admin-panel"><h2>Add an administrator</h2><p>Approved admins can edit public content and ordinary user accounts. They cannot add other administrators.</p><form className="admin-form" onSubmit={add}><label>Email<input type="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)}/></label><label>Display name (for a new account)<input maxLength={120} value={displayName} onChange={event => setDisplayName(event.target.value)}/></label><button className="site-button" disabled={busy}>{busy ? 'Adding…' : 'Grant admin access'}</button></form></section></div>;
}

export default function AdminPortalPage() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('faqs');
  const [content, setContent] = useState({ faqs: [], testimonials: [] });
  const [message, setMessage] = useState(null);
  const notify = useCallback((text, error = false) => setMessage({ text, error }), []);
  useEffect(() => {
    const controller = new AbortController();
    portalRequest('/session', { signal: controller.signal }).then(result => setAdmin(result.admin)).catch(error => { if (error.name !== 'AbortError' && error.status !== 401) notify(error.message, true); }).finally(() => setChecking(false));
    return () => controller.abort();
  }, [notify]);
  const request = useCallback(async (path, options = {}) => {
    try { return await portalRequest(path, { ...options, csrf: admin?.csrf }); }
    catch (error) { if (error.status === 401) { setAdmin(null); notify('Your session ended. Please sign in again.', true); } throw error; }
  }, [admin?.csrf, notify]);
  const reload = useCallback(async () => { setContent(await request('/content')); }, [request]);
  useEffect(() => { if (admin) reload().catch(error => notify(error.message, true)); }, [admin, reload, notify]);
  async function logout() {
    try { await request('/auth/logout', { method: 'POST' }); setAdmin(null); setContent({ faqs: [], testimonials: [] }); setMessage(null); }
    catch (error) { notify(error.message, true); }
  }
  return <div className="admin-site"><PageMeta title="Admin portal" description="Authorized Workside Signals administration." noindex/><header className="admin-topbar"><Brand/><div>{admin && <small>{admin.email} · {admin.role}</small>}<ThemeToggle compact/><Link className="site-text-link dark" to="/">View website ↗</Link>{admin && <button className="site-button site-button-secondary" onClick={logout}>Sign out</button>}</div></header>{checking ? <p className="admin-skeleton" role="status">Checking your session…</p> : !admin ? <>{message && <div className="site-container"><p role="alert" className="admin-message is-error">{message.text}</p></div>}<AdminLogin onLogin={value => { setAdmin(value); setMessage(null); setTab('faqs'); }}/></> : <div className="admin-workspace"><div className="admin-page-title"><div><p className="site-eyebrow">YOUR WEBSITE. YOUR WORKSPACE.</p><h1>Website administration</h1><p>Manage content and the people authorized to use Workside Signals.</p></div><span className={`admin-pill ${admin.role}`}>{admin.isOwner ? 'Platform owner' : 'Administrator'}</span></div><div className="admin-tabs" role="tablist" aria-label="Administration areas">{[['faqs', 'FAQs'], ['testimonials', 'Testimonials'], ['users', 'Users'], ...(admin.isOwner ? [['admins', 'Administrators']] : [])].map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} aria-controls="admin-panel" onClick={() => { setTab(key); setMessage(null); }}>{label}</button>)}</div>{message && <p role={message.error ? 'alert' : 'status'} className={`admin-message${message.error ? ' is-error' : ''}`}>{message.text}</p>}<div id="admin-panel" role="tabpanel">{['faqs', 'testimonials'].includes(tab) && <ContentManager key={tab} kind={tab} entries={content[tab]} request={request} reload={reload} notify={notify}/>} {tab === 'users' && <UsersManager admin={admin} request={request} notify={notify}/>} {tab === 'admins' && admin.isOwner && <AdminsManager request={request} notify={notify}/>}</div></div>}<p className="admin-copyright">{COPYRIGHT.full} · <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link></p></div>;
}
