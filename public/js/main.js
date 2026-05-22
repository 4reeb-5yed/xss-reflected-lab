/**
 * public/js/main.js
 * XSS Training Platform — Global Client-Side JavaScript
 *
 * Handles shared UI behaviours: active nav link highlighting,
 * collapsible info panels, and lab utility functions.
 */

'use strict';

// ── Active navigation link ────────────────────────────────────────────────────
// Highlights the nav link matching the current path
document.addEventListener('DOMContentLoaded', function () {
  const path  = window.location.pathname;
  const links = document.querySelectorAll('.nav__link');
  links.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href && href !== '/' && path.startsWith(href)) {
      link.classList.add('nav__link--active');
    } else if (href === '/' && path === '/') {
      link.classList.add('nav__link--active');
    }
  });
});
