import { useEffect } from 'react';
import { PageMeta, SiteLayout } from '../../components/public/SiteLayout';
import articleSource from '/articles/weekly-competitive-intelligence-report/index.html?raw';

// The Vite article entry also serves this same editorial HTML to crawlers.
const articleDocument = new DOMParser().parseFromString(articleSource, 'text/html');
const article = articleDocument.querySelector('article');
const metadata = articleDocument.querySelector('meta[name="description"]').content;
const canonicalPath = new URL(articleDocument.querySelector('link[rel="canonical"]').href).pathname;

export default function WeeklyCompetitiveIntelligenceReport() {
  useEffect(() => {
    const existing = [...document.head.querySelectorAll('[data-weekly-report]')];
    const entries = existing.length ? existing : [...articleDocument.head.querySelectorAll('[data-weekly-report]')].map(node => document.head.appendChild(node.cloneNode(true)));
    return () => entries.forEach(node => node.remove());
  }, []);

  return <SiteLayout>
    <PageMeta title={article.querySelector('h1').textContent} description={metadata} canonicalPath={canonicalPath} />
    <article className={article.className} dangerouslySetInnerHTML={{ __html: article.innerHTML }} />
  </SiteLayout>;
}
