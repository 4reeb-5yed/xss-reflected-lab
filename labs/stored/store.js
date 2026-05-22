/**
 * labs/stored/store.js
 * XSS Training Platform — In-Memory Comment Store
 *
 * This module simulates a database for the Stored XSS lab.
 * It stores forum posts and their comments as plain JavaScript objects
 * in a module-level array (singleton pattern).
 *
 * WHY IN-MEMORY (not a real DB):
 *   - No database infrastructure needed
 *   - Self-contained in Docker container
 *   - Fast reset (POST /stored/reset)
 *   - Focuses student attention on XSS, not DB setup
 *
 * ARCHITECTURE NOTE:
 *   Because this is a module-level singleton, the same store instance
 *   is accessible from all route handlers. This is intentional — it
 *   enables the future exploit chaining labs where a Reflected XSS payload
 *   can plant a comment via fetch() into this store.
 *
 * DATA RESETS:
 *   The store resets to seed data when the Docker container restarts
 *   OR when POST /stored/reset is called. This gives students a clean
 *   slate without needing to rebuild the container.
 */

'use strict';

// ============================================================
// Seed data — default forum posts and comments
// This is what the forum looks like before any XSS payloads are injected
// ============================================================
function createSeedData() {
  return [
    {
      id:        1,
      title:     'Welcome to DevForum — Getting Started',
      author:    'admin',
      body:      'Welcome to DevForum! This is the internal developer discussion platform. Post questions, share knowledge, and collaborate with your team. Please keep discussions technical and professional.',
      tags:      ['announcements', 'general'],
      createdAt: new Date('2024-01-15T09:00:00Z').toISOString(),
      comments: [
        {
          id:        1,
          author:    'alice_dev',
          body:      'Thanks for setting this up! Really useful for async discussions.',
          createdAt: new Date('2024-01-15T10:30:00Z').toISOString()
        },
        {
          id:        2,
          author:    'bob_ops',
          body:      'Agreed. Much better than the old email threads. Can we pin important topics?',
          createdAt: new Date('2024-01-15T11:15:00Z').toISOString()
        }
      ]
    },
    {
      id:        2,
      title:     'Q3 API Performance — Discussion Thread',
      author:    'charlie_eng',
      body:      'Opening this thread to discuss the Q3 API latency issues we\'ve been seeing. P99 latency on the /orders endpoint spiked to 2.1s last Tuesday. Sharing observations and potential fixes here.',
      tags:      ['api', 'performance', 'backend'],
      createdAt: new Date('2024-01-18T14:00:00Z').toISOString(),
      comments: [
        {
          id:        3,
          author:    'diana_sre',
          body:      'I traced the spike to the database connection pool getting exhausted under load. We\'re hitting the 100-connection limit on the read replica.',
          createdAt: new Date('2024-01-18T15:00:00Z').toISOString()
        },
        {
          id:        4,
          author:    'evan_backend',
          body:      'For the connection pool issue — we should look at PgBouncer in transaction mode. Should reduce active connections significantly.',
          createdAt: new Date('2024-01-18T16:30:00Z').toISOString()
        }
      ]
    },
    {
      id:        3,
      title:     'New Developer Onboarding Checklist',
      author:    'hr_ops',
      body:      'Updated the onboarding checklist for new engineers joining the team. Please review and comment with any steps you think are missing.',
      tags:      ['onboarding', 'process'],
      createdAt: new Date('2024-01-20T09:00:00Z').toISOString(),
      comments: [
        {
          id:        5,
          author:    'fiona_lead',
          body:      'Looks good overall. I\'d suggest adding a step for requesting VPN access on day 1 — it\'s caused delays for the last three joiners.',
          createdAt: new Date('2024-01-20T10:00:00Z').toISOString()
        }
      ]
    }
  ];
}

// The in-memory store — module-level singleton
// Initialized with seed data on first import
let posts = createSeedData();

// Auto-increment ID counter for new comments
let nextCommentId = 100;

// ── Store API ──────────────────────────────────────────────────────────────────

/**
 * Returns all posts (without comments, for listing page).
 * @returns {Array}
 */
function getAllPosts() {
  return posts.map(p => ({
    id:           p.id,
    title:        p.title,
    author:       p.author,
    tags:         p.tags,
    createdAt:    p.createdAt,
    commentCount: p.comments.length,
    // Show preview of last comment — helps demo that malicious comments are stored
    lastComment:  p.comments.length > 0 ? p.comments[p.comments.length - 1] : null
  }));
}

/**
 * Returns a single post with all its comments.
 * @param {number|string} postId
 * @returns {object|null}
 */
function getPostById(postId) {
  return posts.find(p => p.id === parseInt(postId, 10)) || null;
}

/**
 * Adds a comment to a post.
 *
 * ============================================================
 * ⚠️  INTENTIONAL VULNERABILITY — EDUCATIONAL PURPOSE ONLY
 * ============================================================
 * WHAT:    The `body` parameter is stored RAW without any sanitization.
 *
 * WHY BAD: When this comment is later rendered in the EJS template
 *          with <%- comment.body %>, the browser will receive the raw
 *          HTML/JS payload and execute it. Every user who loads the
 *          post page after this comment is stored will be affected.
 *
 * FIX:     Sanitize on input:
 *            const sanitizeHtml = require('sanitize-html');
 *            const cleanBody = sanitizeHtml(body, { allowedTags: [] });
 *          OR encode on output:
 *            Use <%= comment.body %> instead of <%- comment.body %>
 *
 * CWE:     CWE-79 — Improper Neutralization of Input During Web Page Generation
 * ============================================================
 *
 * @param {number|string} postId
 * @param {string} author
 * @param {string} body  — ⚠️  Stored raw, no sanitization
 * @returns {object|null} The created comment, or null if post not found
 */
function addComment(postId, author, body) {
  const post = getPostById(postId);
  if (!post) return null;

  const comment = {
    id:        nextCommentId++,
    author:    author || 'anonymous',
    body,                               // ⚠️  VULNERABLE: raw, unsanitized content
    createdAt: new Date().toISOString()
  };

  post.comments.push(comment);
  return comment;
}

/**
 * Resets the store back to the original seed data.
 * Called by POST /stored/reset to give students a clean slate.
 */
function resetStore() {
  posts         = createSeedData();
  nextCommentId = 100;
}

/**
 * Returns the total number of comments across all posts.
 * Used for the reset confirmation message.
 * @returns {number}
 */
function getTotalCommentCount() {
  return posts.reduce((sum, p) => sum + p.comments.length, 0);
}

module.exports = {
  getAllPosts,
  getPostById,
  addComment,
  resetStore,
  getTotalCommentCount
};
