/**
 * routes/dom.js
 * XSS Training Platform — Lab 1.2 DOM-Based XSS Routes
 *
 * Route map:
 *   GET  /dom     → Lab home (CorpNest Employee Dashboard)
 *
 * KEY EDUCATIONAL POINT:
 *   There is only ONE server-side route here. The vulnerability exists
 *   entirely in the client-side JavaScript (public/js/labs/dom.js).
 *
 *   The server receives: GET /dom
 *   The server never sees: GET /dom#<img src=x onerror=alert(1)>
 *
 *   The hash fragment (#...) is kept by the browser — it is never included
 *   in the HTTP request. This is standard browser behavior (RFC 3986).
 *
 *   This means:
 *   - No server log will show the payload
 *   - No WAF inspecting HTTP traffic will see the payload
 *   - No server-side input filter can catch it
 *   - The vulnerability is 100% client-side
 */

'use strict';

const express    = require('express');
const router     = express.Router();
const domHandler = require('../labs/dom/handler');

/**
 * GET /dom
 * Serves the DOM XSS lab page (static HTML + client JS).
 * The server simply renders the template — no user input is processed here.
 * All vulnerability logic is in public/js/labs/dom.js.
 */
router.get('/', domHandler.index);

module.exports = router;
