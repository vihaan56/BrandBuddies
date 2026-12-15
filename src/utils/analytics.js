// Only send public page paths, campaign attribution and predefined event labels.
let activeId = '';
let lastPage = '';
let previousUrl = '';

export function publicUrl(href) {
  const url = new URL(href);
  const safe = new URL(url.pathname, url.origin);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id','gclid']) {
    const value = url.searchParams.get(key);
    if (value && !value.includes('@')) safe.searchParams.set(key, value.slice(0, 150));
  }
  return safe.href;
}

function tag() {
  window.dataLayer.push(arguments);
}

export function trackPage(id) {
  if (activeId && activeId !== id) {
    window['ga-disable-' + activeId] = true;
    activeId = lastPage = previousUrl = '';
  }
  if (!/^G-[A-Z0-9]+$/.test(id) || location.pathname.startsWith('/admin')) return;
  const url = publicUrl(location.href);
  if (activeId === id && lastPage === url) return;
  if (!activeId) {
    activeId = id;
    window['ga-disable-' + id] = false;
    window.dataLayer ||= [];
    if (!document.getElementById('bb-ga4-script')) {
      tag('js', new Date());
      const script = document.createElement('script');
      script.id = 'bb-ga4-script';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(script);
    }
    tag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  }
  previousUrl = lastPage || (document.referrer ? new URL(document.referrer).origin : '');
  lastPage = url;
  send('page_view', {});
}

function send(event, params) {
  if (!activeId || location.pathname.startsWith('/admin')) return;
  tag('event', event, { send_to: activeId, page_location: lastPage, page_referrer: previousUrl, ...params });
}

export function whatsappClick(placement) {
  if (['floating','footer','contact'].includes(placement)) send('whatsapp_click', { placement });
}

export function enquiryReceived(kind) {
  if (['audit','consultation','project'].includes(kind)) send('generate_lead', { lead_type: kind });
}
