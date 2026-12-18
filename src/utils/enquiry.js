// Fragments preserve form selections without creating separate crawlable URLs.
export function enquiryLink(service, focusForm = false) {
  const params = new URLSearchParams({ service });
  if (focusForm) params.set('enquiry', '1');
  return '/contact#' + params;
}

export function readEnquiry({ hash, search }) {
  const params = new URLSearchParams(hash.slice(1));
  return {
    initialService: params.get('service') || new URLSearchParams(search).get('service') || '',
    focusForm: hash === '#enquiry' || params.has('enquiry'),
  };
}
