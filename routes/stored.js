/**
 * routes/stored.js
 * XSS Training Platform — Lab 1.3 Stored XSS Routes
 *
 * Route map:
 *   GET  /stored                        → Lab home (DevForum post list)
 *   GET  /stored/post/:postId           → Individual forum post + comments
 *   POST /stored/post/:postId/comment   → Submit a new comment (VULNERABLE)
 *   POST /stored/reset                  → Reset all comments (lab utility)
 */

'use strict';

const express       = require('express');
const router        = express.Router();
const storedHandler = require('../labs/stored/handler');

/**
 * GET /stored
 * Renders the DevForum post listing page.
 */
router.get('/', storedHandler.index);

/**
 * GET /stored/post/:postId
 * Renders an individual forum post with all stored comments.
 *
 * ⚠️  INTENTIONAL VULNERABILITY:
 *   Comments are rendered using <%- comment.body %> in the EJS template,
 *   which inserts raw HTML without encoding. Any stored XSS payload
 *   in comment.body will execute in every visitor's browser.
 */
router.get('/post/:postId', storedHandler.viewPost);

/**
 * POST /stored/post/:postId/comment
 * Accepts a new comment and stores it in the in-memory store.
 *
 * ⚠️  INTENTIONAL VULNERABILITY:
 *   req.body.comment is stored without any sanitization.
 *   The raw payload is persisted and later rendered unescaped to all visitors.
 */
router.post('/post/:postId/comment', storedHandler.addComment);

/**
 * POST /stored/reset
 * Utility endpoint — resets all comments back to default seed data.
 * Allows students to clear their payloads and start fresh without restarting Docker.
 */
router.post('/reset', storedHandler.reset);

module.exports = router;
