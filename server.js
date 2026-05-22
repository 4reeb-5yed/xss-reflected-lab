/**
 * server.js
 * XSS Training Platform — Main Application Entry Point
 *
 * This is the top-level Express bootstrap. It:
 *   1. Imports and configures all middleware
 *   2. Registers EJS as the template engine
 *   3. Mounts all lab route handlers
 *   4. Starts the HTTP server on PORT 3000
 *
 * INTENTIONALLY VULNERABLE — Educational purposes only.
 * All vulnerabilities are deliberately kept exploitable.
 * Never deploy this outside an isolated environment.
 */

'use strict';

const express    = require('express');
const path       = require('path');
const session    = require('express-session');

// ── Custom middleware ──────────────────────────────────────────────────────────
const { requestLogger } = require('./middleware/logger');
const { setHeaders }    = require('./middleware/headers');

// ── Route handlers ─────────────────────────────────────────────────────────────
const indexRouter    = require('./routes/index');
const reflectedRouter = require('./routes/reflected');
const domRouter      = require('./routes/dom');
const storedRouter   = require('./routes/stored');

// ── App setup ─────────────────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

// ── View engine — EJS ─────────────────────────────────────────────────────────
// EJS is chosen intentionally because it supports <%- %> (unescaped rendering),
// which allows us to demonstrate server-side XSS injection sinks explicitly.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static files ──────────────────────────────────────────────────────────────
// Serves CSS, JS, and images from /public
app.use(express.static(path.join(__dirname, 'public')));

// ── Body parsers ──────────────────────────────────────────────────────────────
// Required to parse POST request bodies (used in Stored XSS lab)
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ── Session middleware ─────────────────────────────────────────────────────────
// express-session is configured here to simulate an authenticated session.
// This enables future exploit chaining demos where document.cookie is meaningful.
// ⚠️  INTENTIONAL: httpOnly is FALSE so JavaScript can read the cookie —
//     this is the condition that makes session hijacking via XSS possible.
app.use(session({
  secret: 'xss-lab-not-a-real-secret',   // Intentionally weak secret
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: false,    // ⚠️  INTENTIONAL: allows JS to read document.cookie
    secure: false,      // ⚠️  INTENTIONAL: works over plain HTTP
    maxAge: 1000 * 60 * 60 * 24  // 24h session lifetime
  },
  name: 'xss_lab_session'
}));

// ── Custom middleware: Security headers ───────────────────────────────────────
// Sets intentionally permissive headers (no CSP, no X-XSS-Protection)
// to ensure payloads execute without browser-level interference.
app.use(setHeaders);

// ── Custom middleware: Request logger ─────────────────────────────────────────
// Educational logger that highlights XSS payloads in terminal output.
// This helps students see their payloads arriving at the server (or NOT,
// in the case of DOM XSS — which is the key teaching point).
app.use(requestLogger);

// ── Assign a demo session cookie on first visit ───────────────────────────────
// This gives students a real cookie value to steal in cookie theft demos.
app.use((req, res, next) => {
  if (!req.session.user) {
    req.session.user = {
      id: 'demo-user-' + Math.random().toString(36).substring(2, 9),
      username: 'lab_student',
      role: 'trainee',
      // Simulated high-value token — represents what an attacker wants to steal
      authToken: 'tok_' + Math.random().toString(36).substring(2, 18)
    };
  }
  // Make session data available to all EJS templates via res.locals
  res.locals.session = req.session;
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/',          indexRouter);     // Platform home / lab dashboard
app.use('/reflected', reflectedRouter); // Lab 1.1 — Reflected XSS
app.use('/dom',       domRouter);       // Lab 1.2 — DOM-Based XSS
app.use('/stored',    storedRouter);    // Lab 1.3 — Stored XSS

// ── API status endpoint ───────────────────────────────────────────────────────
// Lightweight health-check. Also establishes the /api/* pattern used
// in future exploit chaining labs (/api/steal, /api/exfil, /api/log).
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    platform: 'XSS Training Platform',
    version: '1.0.0',
    labs: {
      'reflected': '/reflected',
      'dom':       '/dom',
      'stored':    '/stored'
    },
    warning: 'INTENTIONALLY VULNERABLE — Educational use only'
  });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('404', {
    title: '404 — Page Not Found',
    path: req.path
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.stack);
  res.status(500).render('error', {
    title: '500 — Server Error',
    message: err.message,
    stack: process.env.NODE_ENV !== 'production' ? err.stack : null
  });
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║         XSS Training Platform — HackoSquad Docker Lab        ║');
  console.log('╠══════════════════════════════════════════════════════════════╣');
  console.log(`║  Platform URL:  http://localhost:${PORT}                          ║`);
  console.log('║                                                              ║');
  console.log('║  Lab 1.1 — Reflected XSS:  http://localhost:' + PORT + '/reflected   ║');
  console.log('║  Lab 1.2 — DOM-Based XSS:  http://localhost:' + PORT + '/dom         ║');
  console.log('║  Lab 1.3 — Stored XSS:     http://localhost:' + PORT + '/stored      ║');
  console.log('║                                                              ║');
  console.log('║  ⚠️  INTENTIONALLY VULNERABLE — Isolated environment only    ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('');
});

module.exports = app;
