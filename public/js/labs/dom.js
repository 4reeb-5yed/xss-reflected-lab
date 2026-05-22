/**
 * public/js/labs/dom.js
 * XSS Training Platform — Lab 1.2 DOM-Based XSS
 *
 * ============================================================
 * ⚠️  INTENTIONAL VULNERABILITY — EDUCATIONAL PURPOSE ONLY
 * ============================================================
 * THIS FILE CONTAINS THE DOM XSS VULNERABILITY.
 *
 * WHAT:
 * This script reads the URL hash fragment (window.location.hash)
 * and writes it directly into the innerHTML of the
 * #welcome-message element.
 *
 * Because innerHTML parses HTML, attacker-controlled input
 * becomes executable browser content.
 *
 * WHY BAD:
 * Visiting:
 *
 *   /dom#<img src=x onerror=alert(document.cookie)>
 *
 * causes:
 *   1. The browser to read the hash fragment
 *   2. The script to inject it into innerHTML
 *   3. The browser to render the HTML
 *   4. The onerror event to execute JavaScript
 *
 * IMPORTANT:
 * The server NEVER sees the payload.
 * Everything happens inside the browser.
 *
 * SOURCE:
 *   window.location.hash
 *
 * SINK:
 *   element.innerHTML
 *
 * FIX:
 *   Use textContent instead of innerHTML
 *
 * CWE:
 *   CWE-79 — Cross-Site Scripting (XSS)
 * ============================================================
 */

'use strict';

window.addEventListener('DOMContentLoaded', function () {

  // Read the URL hash fragment
  // Example:
  //   /dom#hello
  // becomes:
  //   hello
  //
  // decodeURIComponent() converts:
  //   %3Cimg%20src=x%20onerror=alert(1)%3E
  // back into:
  //   <img src=x onerror=alert(1)>

  var hash = decodeURIComponent(
    window.location.hash.substring(1)
  );

  // Target DOM elements
  var welcomeEl = document.getElementById('welcome-message');
  var hintEl = document.getElementById('hash-hint');

  if (!welcomeEl) return;

  // Only process if hash exists
  if (hash) {

    // Hide instructional hint
    if (hintEl) {
      hintEl.style.display = 'none';
    }

    // ============================================================
    // ⚠️  VULNERABLE SINK
    // ============================================================
    //
    // innerHTML parses attacker-controlled input as HTML.
    //
    // Example payload:
    //   <img src=x onerror=alert(1)>
    //
    // SAFE VERSION:
    //   welcomeEl.textContent = hash;
    //
    // ============================================================

    welcomeEl.innerHTML = hash;

    // Add styling state
    welcomeEl.classList.add(
      'welcome-banner__message--active'
    );
  }

});