export function siteOrigin(configured) {
  const origin = configured?.trim().replace(/\/+$/, '');
  return !origin || /^https?:\/\/(?:www\.)?brandbuddies\.co\.in$/i.test(origin)
    ? 'https://www.brandbuddies.co.in'
    : origin;
}
