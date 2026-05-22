/**
 * routes/index.js
 * XSS Training Platform — Home / Dashboard Route
 *
 * Serves the platform's home page, which acts as the lab dashboard.
 * Lists all available labs with descriptions, difficulty ratings,
 * and links to each lab environment.
 */

'use strict';

const express = require('express');
const router  = express.Router();

/**
 * GET /
 * Renders the platform home page / lab selection dashboard.
 */
router.get('/', (req, res) => {
  res.render('index', {
    title: 'XSS Training Platform — HackoSquad',
    labs: [
      {
        id:          '1.1',
        slug:        'reflected',
        name:        'Reflected XSS',
        subtitle:    'ShopSphere Product Search',
        description: 'The search query is reflected directly into the HTML response without encoding. Inject a payload via the URL query string.',
        difficulty:  'Beginner',
        diffClass:   'badge--green',
        route:       '/reflected',
        cwe:         'CWE-79',
        vector:      'URL Query String (?q=PAYLOAD)',
        sink:        'EJS <%- %> template tag',
        persistence: 'None — per-request only'
      },
      {
        id:          '1.2',
        slug:        'dom',
        name:        'DOM-Based XSS',
        subtitle:    'CorpNest Employee Dashboard',
        description: 'The URL hash fragment is read by client-side JavaScript and written to innerHTML. The server never sees your payload — all in the browser.',
        difficulty:  'Intermediate',
        diffClass:   'badge--yellow',
        route:       '/dom',
        cwe:         'CWE-79',
        vector:      'URL Hash Fragment (#PAYLOAD)',
        sink:        'innerHTML assignment in dom.js',
        persistence: 'None — per-visit only'
      },
      {
        id:          '1.3',
        slug:        'stored',
        name:        'Stored XSS',
        subtitle:    'DevForum Developer Discussion',
        description: 'Comments are stored in memory without sanitization and rendered raw for every visitor. Submit once, affect all users.',
        difficulty:  'Advanced',
        diffClass:   'badge--red',
        route:       '/stored',
        cwe:         'CWE-79',
        vector:      'POST body — comment field',
        sink:        'EJS <%- %> tag + in-memory store',
        persistence: 'Persists until server restart'
      }
    ]
  });
});

module.exports = router;
