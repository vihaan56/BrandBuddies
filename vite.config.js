import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import contactHandler from './api/contact.js';
import { dispatchApiRequest } from './server/router.js';
import { parseJsonBody, sendJson } from './server/middleware/http.js';

function brandBuddiesApiPlugin() {
  return {
    name: 'brand-buddies-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (['/robots.txt', '/sitemap.xml'].includes(req.url?.split('?')[0])) {
          return dispatchApiRequest(req, res);
        }
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }
        if (req.url === '/api/contact' || req.url.startsWith('/api/contact?')) {
          try {
            if ((req.method || 'GET').toUpperCase() === 'POST') {
              req.body = await parseJsonBody(req);
            }
            const compatRes = {
              statusCode: 200,
              setHeader: (k, v) => res.setHeader(k, v),
              status(code) {
                this.statusCode = code;
                return this;
              },
              json(payload) {
                sendJson(res, this.statusCode, payload);
              },
            };
            return await contactHandler(req, compatRes);
          } catch (err) {
            return sendJson(res, 400, { ok: false, error: err.message || 'Bad request' });
          }
        }
        return dispatchApiRequest(req, res);
      });
    },
  };
}

// Inline the small entry stylesheet so first paint needs no extra round trip.
function inlineEntryStyles() {
  return {
    name: 'inline-entry-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        return html.replace(/<link rel="stylesheet" crossorigin href="\/(assets\/index-[^"]+\.css)">/g,
          (tag, file) => bundle[file] ? `<style>${bundle[file].source}</style>` : tag);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), brandBuddiesApiPlugin(), inlineEntryStyles()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
