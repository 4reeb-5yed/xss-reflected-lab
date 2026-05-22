/**
 * routes/reflected.js
 * XSS Training Platform — Lab 1.1 Reflected XSS Routes
 *
 * Route map:
 *   GET  /reflected          → Lab home (search UI — ShopSphere)
 *   GET  /reflected/search   → Search results (VULNERABLE endpoint)
 */

'use strict';

const express          = require('express');
const router           = express.Router();
const reflectedHandler = require('../labs/reflected/handler');

/**
 * GET /reflected
 * Serves the Reflected XSS lab home page.
 * Shows the ShopSphere product search interface.
 */
router.get('/', reflectedHandler.index);

/**
 * GET /reflected/search?q=QUERY
 * Processes search and renders results.
 *
 * ⚠️  INTENTIONAL VULNERABILITY:
 *   req.query.q is passed directly to the EJS template without sanitization.
 *   The template renders it with <%- %> (unescaped), allowing script injection.
 */
router.get('/search', reflectedHandler.search);

module.exports = router;
