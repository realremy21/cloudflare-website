import { renderContactSection } from './contact-partial.js';
import { renderSiteFooter } from './site-footer.js';
import { renderSiteHeader } from './site-header.js';

const CONTACT_MARKER = '<!-- MHSC_CONTACT_PARTIAL -->';
const FOOTER_MARKER = '<!-- MHSC_SITE_FOOTER -->';
const HEADER_MARKER = '<!-- MHSC_SITE_HEADER -->';
const CONTACT_PATHS = new Set(['/', '/index.html', '/contact/', '/contact/index.html']);
const FOOTER_PATHS = new Set(['/', '/index.html', '/newsletter/', '/newsletter/index.html', '/newsletter/issue-1/', '/newsletter/issue-1/index.html']);
const HEADER_ROUTES = new Set([
  '/', '/blog/', '/contact/', '/newsletter/', '/newsletter/issue-1/',
  '/our-story/october-founder-letter/',
  '/solar-panel-cleaning-denver/', '/solar-panel-cleaning-aurora/',
  '/solar-panel-cleaning-colorado-springs/', '/solar-panel-critter-guard-colorado-springs/',
  '/colorado-springs/',
  '/orphaned-solar-systems/',
  '/solar-battery-service/',
  '/sunpower-monitoring-rescue/',
  '/freedom-forever-solar-rescue/',
  '/blue-raven-solar-service/',
  '/ecomark-solar-service/',
  '/solar-detach-and-reset/',
  '/commercial-solar-maintenance-denver/',
  '/solar-panel-cleaning-arvada/', '/solar-panel-cleaning-lakewood/',
  '/solar-panel-cleaning-littleton/', '/solar-panel-inspection-denver/',
  '/solar-panel-snow-removal-denver/',
  '/solar-care-plans/',
  '/solar-panel-maintenance-denver/', '/solar-panel-critter-guard-denver/',
  '/commercial-rooftop-solar-cleaning/', '/colorado-plug-in-balcony-solar/',
  '/robotics-pilot/', '/water-guidelines/',
  '/blog/2026-year-in-review/',
  '/blog/colorado-springs-solar-lawsuit-csu-net-metering/',
  '/blog/baaja-permitting-reform-congress-colorado-solar/',
  '/blog/what-detach-and-reset-should-cost-colorado/',
  '/blog/after-the-storm-solar-check-denver-november-2026/',
  '/blog/posigen-wind-down-solar-servicing-colorado/',
  '/blog/solar-monitoring-app-alerts-decoded/',
  '/blog/enphase-layoffs-colorado-homeowners/',
  '/blog/colorado-solar-for-all-back/',
  '/blog/solar-panel-critter-guard-denver-guide/',
  '/blog/2025-solar-tax-credit-october-15-filing-deadline/',
  '/blog/plug-in-solar-colorado-certification-guide/',
  '/blog/xcel-rate-increase-fall-solar-panel-cleaning/',
  '/blog/hail-damage-solar-panels/',
  '/blog/freedom-forever-bankruptcy/',
  '/blog/core-electric-battery-storage-colorado-solar-homes/',
  '/blog/solar-panel-cleaning-cost-denver/',
  '/blog/pigeon-proofing-solar-panels-denver/',
  '/blog/solar-installer-bankrupt-now-what/',
  '/blog/mosaic-solar-bankruptcy-who-services-your-loan/',
  '/blog/xcel-denver-franchise-vote-what-it-means-for-solar-homes/',
  '/blog/solar-panel-inspection-denver-what-it-covers/',
  '/blog/denver-question-2k-passed-xcel-franchise-what-it-means-for-solar-homes/',
  '/blog/colorado-new-governor-weiser-puc-what-it-means-for-solar-homes/',
  '/blog/solar-access-colorado-plug-in-solar-launch/',
  '/blog/colorado-puc-meter-collar-hearing-recap/',
  '/blog/colorado-springs-utilities-solar-rate-change-2027/',
  '/blog/solar-panel-snow-removal-denver-winter-guide/',
  '/blog/xcel-solar-bank-election-colorado/',
  '/blog/hail-damage-solar-panels-denver-insurance-claim-guide/',
  '/blog/apex-solar-solutions-left-colorado/',
  '/blog/foothills-wind-check-solar-panels/',
  '/blog/solar-detach-and-reset-colorado/',
  '/blog/solar-for-all-appeal-colorado/',
]);
const HEADER_QUOTE_LINKS = {
  '/solar-panel-cleaning-denver/': '/?service=cleaning#contact',
  '/solar-panel-cleaning-aurora/': '/?service=cleaning#contact',
  '/solar-panel-maintenance-denver/': '/?service=maintenance#contact',
  '/sunpower-monitoring-rescue/': '/?service=maintenance#contact',
  '/freedom-forever-solar-rescue/': '/?service=maintenance#contact',
  '/blue-raven-solar-service/': '/?service=maintenance#contact',
  '/ecomark-solar-service/': '/?service=maintenance#contact',
  '/solar-panel-critter-guard-denver/': '/?service=critter#contact',
  '/solar-panel-cleaning-colorado-springs/': '/?service=cleaning#contact',
  '/solar-panel-critter-guard-colorado-springs/': '/?service=critter#contact',
  '/commercial-rooftop-solar-cleaning/': '/?service=commercial#contact',
  '/colorado-plug-in-balcony-solar/': '/?service=plugin#contact',
  '/robotics-pilot/': '#interest-form',
};

function normalizedPagePath(pathname) {
  return pathname.endsWith('/index.html') ? pathname.slice(0, -10) : pathname;
}

export function usesSharedPagePartial(pathname) {
  return CONTACT_PATHS.has(pathname) || FOOTER_PATHS.has(pathname) || HEADER_ROUTES.has(normalizedPagePath(pathname));
}

export async function injectSharedPagePartials(response, pathname) {
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return response;

  let html = await response.text();
  if (HEADER_ROUTES.has(normalizedPagePath(pathname))) {
    if (!html.includes(HEADER_MARKER)) console.error('Site header marker missing', pathname);
    const home = pathname === '/' || pathname === '/index.html';
    const current = home ? 'home' : pathname.startsWith('/blog/') ? 'blog' : pathname.startsWith('/newsletter/') ? 'newsletter' : pathname.startsWith('/contact/') ? 'contact' : '';
    const pagePath = normalizedPagePath(pathname);
    const quoteHref = HEADER_QUOTE_LINKS[pagePath] || '/#contact';
    const quoteLabel = pagePath === '/robotics-pilot/' ? 'Submit a Site' : pagePath === '/colorado-plug-in-balcony-solar/' ? 'Plan Project' : 'Start Quote';
    html = html.replace(HEADER_MARKER, renderSiteHeader({ current, home, quoteHref, quoteLabel }));
  }
  if (CONTACT_PATHS.has(pathname)) {
    if (!html.includes(CONTACT_MARKER)) console.error('Contact partial marker missing', pathname);
    html = html.replace(CONTACT_MARKER, renderContactSection({ home: pathname === '/' || pathname === '/index.html' }));
  }
  if (FOOTER_PATHS.has(pathname)) {
    if (!html.includes(FOOTER_MARKER)) console.error('Site footer marker missing', pathname);
    html = html.replace(FOOTER_MARKER, renderSiteFooter());
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
}
