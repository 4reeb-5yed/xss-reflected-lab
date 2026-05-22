/**
 * public/js/main.js
 * XSS Training Platform — Global Client-Side JavaScript
 *
 * Handles:
 * - Active nav highlighting
 * - Runtime analytics initialization
 * - Reflected XSS analyst flow
 */

'use strict';

/* =========================================================
   Active Navigation Highlighting
========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  const path = window.location.pathname;

  const links = document.querySelectorAll('.nav__link');

  links.forEach(function (link) {

    const href = link.getAttribute('href');

    if (href && href !== '/' && path.startsWith(href)) {

      link.classList.add('nav__link--active');

    }

    else if (href === '/' && path === '/') {

      link.classList.add('nav__link--active');

    }

  });

});

/* =========================================================
   Analytics Runtime Banner
========================================================= */

console.log(
  "%cShopSphere Analytics Engine Loaded",
  "color: #8ea6ff; font-size: 14px; font-weight: bold;"
);

console.log(
  "Analytics runtime initialized."
);

/* =========================================================
   Internal Runtime Configuration
========================================================= */

window.reportingConfig = {

  endpoint:
    '/reflected/internal/reporting/v2',

  sessionKey:
    'A7F29-KD92-LX11'

};

/* =========================================================
   Reflected XSS Analyst Flow
========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  const renderedPage = document.body.innerHTML;

  const suspiciousPayloadDetected = (

    renderedPage.includes('alert(1)') ||

    renderedPage.includes('<script>') ||

    renderedPage.includes('onerror=')

  );

  if (suspiciousPayloadDetected) {

    const panel = document.getElementById(
      'debug-panel'
    );

    if (panel) {

      panel.classList.remove('hidden');

    }

  }

});