/**
 * labs/dom/handler.js
 * XSS Training Platform — Lab 1.2 DOM-Based XSS Business Logic
 *
 * NOTE: This handler is intentionally minimal.
 *
 * The vulnerability in Lab 1.2 is entirely CLIENT-SIDE. The server does
 * nothing more than serve a static HTML page. All dangerous processing
 * happens in public/js/labs/dom.js, which reads window.location.hash
 * and writes it to innerHTML.
 *
 * The server cannot see, log, filter, or prevent DOM XSS because
 * the URL hash fragment is never transmitted in the HTTP request.
 * This is the core educational insight of DOM-Based XSS.
 */

'use strict';

/**
 * GET /dom
 * Renders the CorpNest Employee Dashboard page.
 *
 * This is a completely static render — no user input processed.
 * The server simply returns the HTML shell. The browser then loads
 * dom.js which contains the vulnerable innerHTML assignment.
 *
 * KEY INSIGHT FOR STUDENTS:
 *   When you visit /dom#<img src=x onerror=alert(1)>
 *   the server only sees: GET /dom
 *   The #<img...> part never leaves your browser.
 */
function index(req, res) {
  res.render('dom/index', {
    title:   'CorpNest — Employee Dashboard',
    labId:   '1.2',
    labName: 'DOM-Based XSS'
  });
}

module.exports = { index };
