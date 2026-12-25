// Google Analytics, or Plausible when no GA id is set. Off in `next dev`.
// The env vars are read while the page is built, so they keep their PUBLIC_ names.
const analyticsEnabled =
  process.env.NODE_ENV === 'production' && process.env.PUBLIC_ANALYTICS_DISABLED !== 'true';
const gaMeasurementId = process.env.PUBLIC_GA_MEASUREMENT_ID;
const plausibleDomain = process.env.PUBLIC_PLAUSIBLE_DOMAIN;
const plausibleSrc = process.env.PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.outbound-links.js';

// Click tracking shared by GA and Plausible: tagged links, then every outbound link.
const trackOutboundLinks = `
// Links with data-track="event_name" send that event, with data-track-params as its parameters.
document.addEventListener('click', function(event) {
  const tracked = event.target?.closest?.('[data-track]');
  if (!tracked) return;
  let params = {};
  try { params = JSON.parse(tracked.dataset.trackParams || '{}'); } catch (error) {}
  window.trackSiteEvent?.(tracked.dataset.track, params);
});
document.addEventListener('click', function(event) {
  const link = event.target?.closest?.('a[href]');
  if (!link) return;
  const url = new URL(link.href, window.location.href);
  if (url.hostname === window.location.hostname) return;
  window.trackSiteEvent('outbound_link_click', {
    link_url: url.href,
    link_text: link.textContent?.trim().slice(0, 80) || '',
  });
});`;

function gaScript(id: string, contentGroup: string) {
  return `
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

// Visit any page with ?internal=on once to mark this browser as yours;
// GA's "Internal Traffic" data filter then drops its hits. ?internal=off undoes it.
let isInternal = false;
try {
  const internalParam = new URLSearchParams(window.location.search).get('internal');
  if (internalParam === 'on') localStorage.setItem('ga_internal', '1');
  if (internalParam === 'off') localStorage.removeItem('ga_internal');
  isInternal = localStorage.getItem('ga_internal') === '1';
} catch (error) {}

const config = { content_group: ${JSON.stringify(contentGroup)} };
if (isInternal) config.traffic_type = 'internal';

gtag('js', new Date());
gtag('config', ${JSON.stringify(id)}, config);

window.trackSiteEvent = function(eventName, params) { gtag('event', eventName, params || {}); };
${trackOutboundLinks}`;
}

const plausibleScript = `
window.plausible = window.plausible || function() {
  (window.plausible.q = window.plausible.q || []).push(arguments);
};
window.trackSiteEvent = function(eventName, params) {
  window.plausible(eventName, { props: params || {} });
};
${trackOutboundLinks}`;

// Groups pages by site section in GA's "Content group" dimension. The 404 page
// gets its own group so bots probing made-up URLs are easy to filter out.
function contentGroupFor(path: string) {
  if (/^\/404(\.html|\/)?$/.test(path)) return 'not_found';
  return path.split('/').filter(Boolean)[0] || 'home';
}

export default function Analytics({ path }: { path: string }) {
  if (!analyticsEnabled) return null;

  if (gaMeasurementId) {
    return (
      <>
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`} />
        <script dangerouslySetInnerHTML={{ __html: gaScript(gaMeasurementId, contentGroupFor(path)) }} />
      </>
    );
  }

  if (plausibleDomain) {
    return (
      <>
        <script defer data-domain={plausibleDomain} src={plausibleSrc} />
        <script dangerouslySetInnerHTML={{ __html: plausibleScript }} />
      </>
    );
  }

  return null;
}
