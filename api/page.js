import { getDatabase } from '../server/db/index.js';
import { handlePublicContentRoute } from '../server/routes/cms.js';
import { render } from '../server/generated/render.js';

export default async function page(req, res) {
  const path = '/' + String(req.query.__page || '').replace(/^\/+/, '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { body } = await handlePublicContentRoute(await getDatabase());
    const { html, status } = await render(path, body);
    res.statusCode = status;
    res.end(html);
  } catch (error) {
    console.error('Public page rendering failed', error.name);
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
    res.end('Temporarily unavailable. Please try again shortly.');
  }
}
