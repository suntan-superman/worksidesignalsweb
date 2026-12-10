import { useState } from 'react';
import { PageMeta, SiteLayout } from '../../components/public/SiteLayout';
import { useSiteContent } from '../../hooks/useSiteContent';

export default function FaqPage() {
  const { faqs, loading, error, retry } = useSiteContent();
  const [search, setSearch] = useState('');
  const results = faqs.filter(item => `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(search.toLowerCase()));
  return <SiteLayout><PageMeta title="Frequently asked questions" description="Answers about Workside Signals, sensor monitoring, integrations, access, and AI-assisted operational review."/><section className="site-page-intro site-container"><p className="site-eyebrow">HELPFUL CONTEXT</p><h1>Frequently asked<br/><em>questions.</em></h1><p>A closer look at the platform, how it works, and how to get started.</p></section><section className="site-container faq-body"><label className="site-search">Search questions<input type="search" placeholder="Try “access”, “integrations”, or “signals”" value={search} onChange={event => setSearch(event.target.value)}/></label>{loading ? <p role="status">Loading questions…</p> : error ? <div className="site-notice" role="alert"><p>{error}</p><button className="site-button" onClick={retry}>Try again</button></div> : <div className="site-accordion">{results.map(item => <details key={item.id}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}{results.length === 0 && <p>No questions match your search. Try another word or contact our team.</p>}</div>}<div className="faq-contact"><h2>Still have a question?</h2><p>We’re happy to help you understand whether Workside Signals fits your workflow.</p><a className="site-text-link dark" href="https://worksidesoftware.com/contact/">Contact Workside Software ↗</a></div></section></SiteLayout>;
}
