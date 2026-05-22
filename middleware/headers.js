/**
 * middleware/headers.js
 * XSS Training Platform — Intentionally Permissive Security Headers
 *
 * PURPOSE:
 *   In a production application, HTTP security headers like Content-Security-Policy
 *   (CSP) and X-XSS-Protection are critical defenses against XSS attacks.
 *
 *   On this training platform, these headers are intentionally OMITTED or set to
 *   their most permissive values so that XSS payloads execute reliably in the browser.
 *
 *   This is the intentional design — students need to see payloads execute in order
 *   to understand the vulnerability.
 *
 * WHAT IS INTENTIONALLY OMITTED / PERMISSIVE:
 *
 *   1. Content-Security-Policy (CSP)
 *      - OMITTED entirely
 *      - A real CSP like "script-src 'self'" would block ALL inline scripts,
 *        preventing <script>alert(1)</script> payloads from executing
 *      - Without CSP, the browser executes any script in the page without restriction
 *
 *   2. X-XSS-Protection
 *      - Set to "0" (DISABLED)
 *      - Older browsers had a built-in XSS auditor (now removed in Chrome/Firefox)
 *      - Setting this to 0 ensures no legacy browser XSS filtering interferes
 *
 *   3. X-Frame-Options
 *      - Set to SAMEORIGIN (not fully blocked)
 *      - Allows iframes from same origin — relevant for future clickjacking labs
 *
 * WHAT IS SET (non-security-relevant, cosmetic):
 *   - X-Powered-By is removed (hides Express version, minimal benefit but cleaner)
 *   - X-Lab-Platform header added for identification purposes
 *
 * REAL-WORLD LESSON:
 *   The absence of these headers on this platform is exactly what makes real-world
 *   applications vulnerable. In production, you would set:
 *
 *   Content-Security-Policy: default-src 'self'; script-src 'self'
 *   X-XSS-Protection: 1; mode=block
 *   X-Frame-Options: DENY
 *   X-Content-Type-Options: nosniff
 *   Referrer-Policy: strict-origin-when-cross-origin
 */

'use strict';

/**
 * setHeaders — Express middleware
 *
 * Applies intentionally permissive HTTP response headers to ensure
 * XSS payloads execute without browser-level interference.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function setHeaders(req, res, next) {
  // ──────────────────────────────────────────────────────────────────────────
  // INTENTIONALLY OMITTED: Content-Security-Policy
  // ──────────────────────────────────────────────────────────────────────────
  // No CSP header is set. This means the browser will execute any JavaScript
  // found in the page, regardless of whether it's legitimate site code or
  // injected attacker code.
  //
  // Secure alternative (not used here):
  // res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'");
  // ──────────────────────────────────────────────────────────────────────────

  // ──────────────────────────────────────────────────────────────────────────
  // INTENTIONALLY PERMISSIVE: X-XSS-Protection disabled
  // ──────────────────────────────────────────────────────────────────────────
  // Legacy browsers had a built-in XSS auditor that could sometimes block
  // simple reflected XSS payloads. We disable it explicitly.
  // (Modern Chrome/Firefox have removed this auditor entirely)
  res.setHeader('X-XSS-Protection', '0');

  // ──────────────────────────────────────────────────────────────────────────
  // INTENTIONALLY PERMISSIVE: X-Frame-Options — allows same-origin frames
  // ──────────────────────────────────────────────────────────────────────────
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  // ──────────────────────────────────────────────────────────────────────────
  // Remove Express signature header (cosmetic, minimal security benefit)
  // ──────────────────────────────────────────────────────────────────────────
  res.removeHeader('X-Powered-By');

  // ──────────────────────────────────────────────────────────────────────────
  // Identification header — labels responses as coming from the lab platform
  // ──────────────────────────────────────────────────────────────────────────
  res.setHeader('X-Lab-Platform', 'XSS-Training-v1.0');
  res.setHeader('X-Lab-Warning', 'Intentionally-Vulnerable-Educational-Only');

  next();
}

module.exports = { setHeaders };
