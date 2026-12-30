const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

const configuredApiUrl = (process.env.API_URL || '').trim();
if (!configuredApiUrl) {
  throw new Error('Configura API_URL antes de iniciar school-web');
}
const url = new URL(configuredApiUrl);
if (!['http:', 'https:'].includes(url.protocol) ||
  url.username || url.password || url.pathname !== '/' ||
  url.search || url.hash) {
  throw new Error('API_URL debe ser un origen HTTP/HTTPS válido, sin /api');
}
const apiUrl = url.origin;

const production = process.env.ENVIRONMENT === 'production' || process.env.NODE_ENV === 'production';
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Política inicial compatible con el JS heredado y las clases de video.
  // No es todavía una CSP estricta para scripts.
  res.set('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
  if (production) res.set('Strict-Transport-Security', 'max-age=31536000');
  next();
});

// Configuración pública en tiempo de ejecución; nunca publicar process.env completo.
app.get('/config.js', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.type('application/javascript').send(
    'window.IUC_CONFIG = Object.freeze(' + JSON.stringify({ apiUrl }) + ');'
  );
});

// Las URLs existentes se conservan, aunque ya no son archivos HTML duplicados.
const portal = require('./views');
app.get(['/app', ...Object.keys(portal.views), ...Object.keys(portal.aliases)], (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.type('html').send(portal.renderPortal(req.path));
});
app.get(['/home/result.html', '/home/success.html'], (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.type('html').send(portal.renderPayment(req.path === '/home/success.html'));
});
app.get('/adviser/receipt.html', (req, res) => {
  res.type('html').send(portal.receipt);
});
app.use(express.static(path.join(__dirname, 'src')));

app.get('/', (req, res) => {
  res.redirect('/home/index.html');
});

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
