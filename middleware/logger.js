/**
 * middleware/logger.js
 * XSS Training Platform — Educational Request Logger
 *
 * Purpose:
 *   This logger is intentionally more verbose than a production logger.
 *   It highlights XSS-related query parameters and POST bodies so that
 *   students can see their payloads arriving at the server in the terminal.
 *
 *   More importantly — for DOM XSS lab (Lab 1.2) — it demonstrates that
 *   hash fragments (#...) are NEVER sent to the server. The terminal will
 *   show only "GET /dom" with no trace of the payload, visually proving
 *   that DOM XSS is invisible to server-side defenses.
 *
 * Educational value:
 *   Reflected XSS  → Terminal WILL show the payload in query string
 *   DOM XSS        → Terminal will NOT show the payload (key teaching point)
 *   Stored XSS     → Terminal WILL show payload in POST body
 */

'use strict';

// Terminal colour codes — ANSI escape sequences for coloured console output
const RESET   = '\x1b[0m';
const RED     = '\x1b[31m';
const YELLOW  = '\x1b[33m';
const GREEN   = '\x1b[32m';
const CYAN    = '\x1b[36m';
const MAGENTA = '\x1b[35m';
const DIM     = '\x1b[2m';
const BOLD    = '\x1b[1m';

/**
 * Patterns that indicate an XSS payload may be present.
 * Used to highlight suspicious requests in the terminal.
 */
const XSS_PATTERNS = [
  /<script/i,
  /onerror\s*=/i,
  /onload\s*=/i,
  /javascript:/i,
  /alert\s*\(/i,
  /document\.cookie/i,
  /<img/i,
  /<svg/i,
  /<iframe/i,
  /innerHTML/i
];

/**
 * Returns true if the string contains patterns matching known XSS payloads.
 * @param {string} str
 * @returns {boolean}
 */
function looksLikeXSS(str) {
  if (!str || typeof str !== 'string') return false;
  return XSS_PATTERNS.some(pattern => pattern.test(str));
}

/**
 * Truncates a string for safe terminal display.
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
function truncate(str, maxLen = 120) {
  if (!str) return '';
  const s = String(str);
  return s.length > maxLen ? s.substring(0, maxLen) + '...' : s;
}

/**
 * requestLogger — Express middleware
 *
 * Logs every incoming request with:
 *   - HTTP method and path
 *   - Query string parameters (highlighted if XSS-like)
 *   - POST body parameters (highlighted if XSS-like)
 *   - Response status code (coloured by severity)
 *   - Response time in ms
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  // Collect query string data
  const queryKeys   = Object.keys(req.query);
  const hasQuery    = queryKeys.length > 0;
  const queryStr    = queryKeys.map(k => `${k}=${req.query[k]}`).join('&');
  const queryIsXSS  = looksLikeXSS(queryStr);

  // Attach a hook to log after response is sent
  res.on('finish', () => {
    const duration    = Date.now() - startTime;
    const statusCode  = res.statusCode;

    // Colour-code the status
    let statusColor = GREEN;
    if (statusCode >= 400 && statusCode < 500) statusColor = YELLOW;
    if (statusCode >= 500) statusColor = RED;

    // Build the base log line
    const method  = req.method.padEnd(6);
    const path    = req.path;
    const status  = `${statusColor}${statusCode}${RESET}`;
    const ms      = `${DIM}${duration}ms${RESET}`;

    console.log(`${DIM}[REQ]${RESET} ${CYAN}${method}${RESET} ${path}  ${status}  ${ms}`);

    // Log query parameters — highlight if XSS-like
    if (hasQuery) {
      if (queryIsXSS) {
        console.log(`  ${BOLD}${RED}⚠️  XSS PAYLOAD DETECTED IN QUERY STRING:${RESET}`);
        queryKeys.forEach(k => {
          const val = req.query[k];
          const marker = looksLikeXSS(val) ? `${RED}⚠️ ${RESET}` : '   ';
          console.log(`  ${marker} ${YELLOW}?${k}${RESET} = ${truncate(val)}`);
        });
        console.log(`  ${DIM}↑ This payload is visible in server logs — key point for Reflected XSS${RESET}`);
      } else {
        queryKeys.forEach(k => {
          console.log(`  ${DIM}?${k} = ${truncate(req.query[k])}${RESET}`);
        });
      }
    }

    // Log POST body — highlight if XSS-like
    if (req.method === 'POST' && req.body && Object.keys(req.body).length > 0) {
      const bodyKeys   = Object.keys(req.body);
      const bodyStr    = bodyKeys.map(k => `${k}=${req.body[k]}`).join('&');
      const bodyIsXSS  = looksLikeXSS(bodyStr);

      if (bodyIsXSS) {
        console.log(`  ${BOLD}${MAGENTA}⚠️  XSS PAYLOAD IN POST BODY (Stored XSS):${RESET}`);
        bodyKeys.forEach(k => {
          const val = req.body[k];
          const marker = looksLikeXSS(val) ? `${MAGENTA}⚠️ ${RESET}` : '   ';
          console.log(`  ${marker} ${YELLOW}body.${k}${RESET} = ${truncate(val)}`);
        });
        console.log(`  ${DIM}↑ This payload will be stored and served to all future visitors${RESET}`);
      } else {
        bodyKeys.forEach(k => {
          console.log(`  ${DIM}body.${k} = ${truncate(req.body[k])}${RESET}`);
        });
      }
    }

    // Special note for /dom route — the key DOM XSS educational moment
    if (req.path === '/dom' || req.path.startsWith('/dom')) {
      console.log(`  ${DIM}${CYAN}ℹ  DOM XSS: hash fragment is NOT logged here — browser keeps it client-side${RESET}`);
    }
  });

  next();
}

module.exports = { requestLogger };
