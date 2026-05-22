/**
 * labs/stored/handler.js
 * XSS Training Platform — Lab 1.3 Stored XSS Business Logic
 *
 * Simulates "DevForum", an internal developer discussion platform.
 * Users can view and comment on posts. Comments are stored in-memory
 * and rendered for all subsequent visitors.
 */

'use strict';

const store = require('./store');

/**
 * GET /stored
 * Renders the DevForum post listing page.
 */
function index(req, res) {
  const posts = store.getAllPosts();
  res.render('stored/index', {
    title:   'DevForum — Developer Discussion',
    labId:   '1.3',
    labName: 'Stored XSS',
    posts
  });
}

/**
 * GET /stored/post/:postId
 * Renders an individual post with all its comments.
 *
 * ============================================================
 * ⚠️  INTENTIONAL VULNERABILITY — EDUCATIONAL PURPOSE ONLY
 * ============================================================
 * WHAT:    post.comments are fetched from the in-memory store and
 *          passed to the EJS template. The template renders each
 *          comment.body with <%- %> (raw, unescaped HTML).
 *
 * WHY BAD: Any comment containing a script payload stored by an attacker
 *          will be executed in EVERY visitor's browser when they load
 *          this page. One injection — unlimited victims.
 *
 * FIX:     Change <%- comment.body %> to <%= comment.body %> in the template
 *          to HTML-encode the output. Or sanitize on input in addComment().
 *
 * CWE:     CWE-79 — Improper Neutralization of Input During Web Page Generation
 * ============================================================
 */
function viewPost(req, res) {
  const postId = req.params.postId;
  const post   = store.getPostById(postId);

  if (!post) {
    return res.status(404).render('404', {
      title: '404 — Post Not Found',
      path:  req.path
    });
  }

  res.render('stored/post', {
    title:   `${post.title} — DevForum`,
    labId:   '1.3',
    labName: 'Stored XSS',
    post                 // ⚠️  Contains raw, unsanitized comment bodies
  });
}

/**
 * POST /stored/post/:postId/comment
 * Accepts a new comment and stores it.
 *
 * ============================================================
 * ⚠️  INTENTIONAL VULNERABILITY — EDUCATIONAL PURPOSE ONLY
 * ============================================================
 * WHAT:    req.body.comment and req.body.author are stored directly
 *          without any sanitization or validation.
 *
 * WHY BAD: The raw payload persists in the in-memory store and will
 *          be rendered to every subsequent visitor of this post.
 *
 * FIX:     Sanitize req.body.comment before storing:
 *            const sanitizeHtml = require('sanitize-html');
 *            const clean = sanitizeHtml(req.body.comment, { allowedTags: [] });
 *
 * CWE:     CWE-79 — Improper Neutralization of Input During Web Page Generation
 * ============================================================
 */
function addComment(req, res) {
  const postId  = req.params.postId;
  const author  = req.body.author  || 'anonymous';
  const body    = req.body.comment || '';           // ⚠️  Raw, unsanitized input

  if (!body.trim()) {
    return res.redirect(`/stored/post/${postId}?error=empty`);
  }

  // ⚠️  VULNERABLE: body stored without sanitization
  const comment = store.addComment(postId, author, body);

  if (!comment) {
    return res.status(404).render('404', {
      title: '404 — Post Not Found',
      path:  req.path
    });
  }

  // Redirect back to the post — payload will execute immediately on redirect
  res.redirect(`/stored/post/${postId}?submitted=1`);
}

/**
 * POST /stored/reset
 * Resets all comments to seed data. Lab utility for students.
 */
function reset(req, res) {
  store.resetStore();
  res.redirect('/stored?reset=1');
}

module.exports = { index, viewPost, addComment, reset };
