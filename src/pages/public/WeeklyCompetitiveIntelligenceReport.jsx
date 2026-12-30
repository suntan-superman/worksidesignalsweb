import { useEffect } from 'react';
import { PageMeta, SiteLayout } from '../../components/public/SiteLayout';
import weeklyReportSource from '/articles/weekly-competitive-intelligence-report/index.html?raw';
import websiteMonitoringSource from '/articles/monitor-competitor-website-changes-2027/index.html?raw';

// The Vite article entry also serves this same editorial HTML to crawlers.
const parseGuide = source => new DOMParser().parseFromString(source, 'text/html');
const weeklyReport = parseGuide(weeklyReportSource);
const websiteMonitoring = parseGuide(websiteMonitoringSource);

function PublicGuide({ articleDocument }) {
  const article = articleDocument.querySelector('article');
  const metadata = articleDocument.querySelector('meta[name="description"]').content;
  const canonicalPath = new URL(articleDocument.querySelector('link[rel="canonical"]').href).pathname;
  useEffect(() => {
    const existing = [...document.head.querySelectorAll('[data-public-guide]')];
    const entries = existing.length ? existing : [...articleDocument.head.querySelectorAll('[data-public-guide]')].map(node => document.head.appendChild(node.cloneNode(true)));
    return () => entries.forEach(node => node.remove());
  }, [articleDocument]);

  return <SiteLayout>
    <PageMeta title={article.querySelector('h1').textContent} description={metadata} canonicalPath={canonicalPath} />
    <article className={article.className} dangerouslySetInnerHTML={{ __html: article.innerHTML }} />
  </SiteLayout>;
}

export default function WeeklyCompetitiveIntelligenceReport() {
  return <PublicGuide articleDocument={weeklyReport} />;
}

export function CompetitorWebsiteMonitoring() {
  return <PublicGuide articleDocument={websiteMonitoring} />;
}
