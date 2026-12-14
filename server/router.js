import { studioAdmin, publicView } from './routes/studio.js';
import { searchFile } from './routes/searchFiles.js';
import { DatabaseConfigError, getDatabase } from './db/index.js';
import { HttpError, sendJson, verifyCsrf } from './middleware/http.js';
import { handleAuthRoutes } from './routes/auth.js';
import { handleCmsRoutes, handlePublicContentRoute } from './routes/cms.js';
import { handleSecurityRoutes } from './routes/security.js';
import { handleUserAndRoleRoutes } from './routes/users.js';

function resolveApiPath(req) {
  const rawUrl = req.url || '/';
  const url = new URL(rawUrl, 'http://localhost');
  const rewritten = req.query?.__route || url.searchParams.get('__route');
  if (rewritten) {
    return `/api/${String(rewritten).replace(/^\/+/, '')}`;
  }
  return url.pathname;
}

export async function dispatchApiRequest(req, res, customDb = null) {
  try {
    verifyCsrf(req);
    const apiPath = resolveApiPath(req);
    const searchRequest = ['/api/public/robots.txt', '/api/public/sitemap.xml'].includes(apiPath)
      && ['GET', 'HEAD'].includes(req.method);
    const db = customDb || await getDatabase().catch(error => {
      if (searchRequest && error instanceof DatabaseConfigError) return null;
      throw error;
    });

    if (apiPath.startsWith('/api/admin/studio/')) {
      return sendJson(res,200,await studioAdmin(req,db,apiPath.slice('/api/admin/studio'.length)));
    }
    if (apiPath === '/api/public/view' && req.method === 'POST') {
      await publicView(req,db);
      return sendJson(res,200,{ ok:true });
    }
    if (apiPath.startsWith('/api/public/image/') && req.method === 'GET') {
      const id = apiPath.split('/').pop().split('.')[0];
      const asset = await db.get('SELECT mime,content FROM studio_images WHERE id=$1',[id]);
      if (!asset) throw new HttpError(404,'MISSING','Image not found.');
      res.setHeader('Content-Type',asset.mime);
      res.setHeader('Cache-Control','public,max-age=86400');
      return res.end(Buffer.from(asset.content,'base64'));
    }

    const file = apiPath.replace(/^\/api\/public\//, '/');
    if (searchRequest) {
      const { type, text } = await searchFile(db, file);
      res.statusCode = 200;
      res.setHeader('Content-Type', type + '; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(req.method === 'HEAD' ? undefined : text);
    }

    if (apiPath === '/api/public/content' && (req.method || 'GET').toUpperCase() === 'GET') {
      const result = await handlePublicContentRoute(db);
      return sendJson(res, result.status, result.body);
    }

    if (apiPath.startsWith('/api/auth/')) {
      const sub = apiPath.slice('/api/auth'.length);
      const result = await handleAuthRoutes(req, res, db, sub);
      if (result) return sendJson(res, result.status, result.body);
    }

    if (apiPath.startsWith('/api/admin/')) {
      const sub = apiPath.slice('/api/admin'.length);

      const userResult = await handleUserAndRoleRoutes(req, res, db, sub);
      if (userResult) return sendJson(res, userResult.status, userResult.body);

      const secResult = await handleSecurityRoutes(req, res, db, sub);
      if (secResult) return sendJson(res, secResult.status, secResult.body);

      const cmsResult = await handleCmsRoutes(req, res, db, sub);
      if (cmsResult) return sendJson(res, cmsResult.status, cmsResult.body);
    }

    return sendJson(res, 404, { ok: false, code: 'NOT_FOUND', error: 'API route not found.' });
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      return sendJson(res, 503, {
        ok: false,
        code: err.code,
        error: err.message,
      });
    }
    if (err instanceof HttpError) {
      return sendJson(res, err.status, {
        ok: false,
        code: err.code,
        error: err.message,
        ...err.extra,
      });
    }
    console.error('[RBAC API Error]', err?.message || err);
    return sendJson(res, 500, {
      ok: false,
      code: 'INTERNAL_SERVER_ERROR',
      error: 'An unexpected server error occurred.',
    });
  }
}
