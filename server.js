
/**
 * Gobuster Demo Site
 * - Directory & file busting (200/301/302/401/403/404)
 * - Robots hints
 * - Fake secrets & backups
 * - VHost mode with localtest.me (resolves to 127.0.0.1)
 *
 * Start:  npm install && npm start
 * Visit:  http://localhost:3000
 *
 * VHosts to try (same port):
 *   http://dev.localtest.me:3000
 *   http://staging.localtest.me:3000   (basic auth: admin / admin123)
 *   http://beta.localtest.me:3000
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const basicAuth = require('express-basic-auth');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Logging
app.use(morgan('dev'));

// Serve static assets from /public (index.html, about.html, robots.txt, etc.)
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

// --- VHOST SIMULATION (via Host header) ---
const vhostPages = {
  'dev.localtest.me': '<h1>Dev Environment</h1><p>Build: 0.3.7-dev</p><p>Try busting hidden paths here too.</p>',
  'beta.localtest.me': '<h1>Beta Environment</h1><p>Experimental features live here.</p>',
};
const stagingAuth = basicAuth({
  users: { 'admin': 'admin123' },
  challenge: true,
  realm: 'staging',
});

app.use((req, res, next) => {
  const host = (req.headers.host || '').split(':')[0];
  if (host === 'staging.localtest.me') {
    // Require basic auth and then show a simple page
    return stagingAuth(req, res, () => {
      res.set('X-Env', 'staging');
      res.send('<h1>Staging Environment</h1><p>Welcome, QA team.</p>');
    });
  }
  if (vhostPages[host]) {
    res.set('X-Env', host.split('.')[0]);
    return res.send(vhostPages[host]);
  }
  next();
});

// --- ROUTES FOR BUSTING PRACTICE ---

// 403s commonly found by dir busting
app.get('/admin', (req, res) => res.sendStatus(403));
app.get('/uploads', (req, res) => res.sendStatus(403));
app.get('/server-status', (req, res) => res.sendStatus(403));
app.get('/.git', (req, res) => res.sendStatus(403));

// 301/302 redirects
app.get('/old', (req, res) => res.redirect(301, '/legacy/'));
app.get('/secret', (req, res) => res.redirect(302, '/login'));

// 200s with juicy pages
app.get('/admin/panel', (req, res) => res.sendFile(path.join(__dirname, 'data', 'admin', 'panel.html')));
app.get('/legacy/', (req, res) => res.sendFile(path.join(__dirname, 'data', 'legacy', 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'data', 'login.html')));
app.get('/notes.txt', (req, res) => res.sendFile(path.join(__dirname, 'public', 'notes.txt')));

// Security.txt (well-known)
app.get('/.well-known/security.txt', (req, res) => res.sendFile(path.join(__dirname, 'public', '.well-known', 'security.txt')));

// Fake secrets / backups
app.get('/.env', (req, res) => res.sendFile(path.join(__dirname, 'data', '.env')));
app.get('/backup.zip', (req, res) => res.sendFile(path.join(__dirname, 'data', 'backup.zip')));

// 404 handler (last)
app.use((req, res) => {
  res.status(404).send('<h1>404</h1><p>Nothing to see here.</p>');
});

app.listen(PORT, () => {
  console.log(`Gobuster demo running on http://localhost:${PORT}`);
  console.log('Try vhosts:');
  console.log('  http://dev.localtest.me:' + PORT);
  console.log('  http://staging.localtest.me:' + PORT + ' (admin/admin123)');
  console.log('  http://beta.localtest.me:' + PORT);
});
