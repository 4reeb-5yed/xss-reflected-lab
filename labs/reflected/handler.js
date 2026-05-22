/**
 * labs/reflected/handler.js
 * XSS Training Platform — Lab 1.1 Reflected XSS Business Logic
 *
 * This handler simulates a product search feature for "ShopSphere",
 * a fictional internal e-commerce portal.
 *
 * The vulnerability: the search query (req.query.q) is passed directly
 * to the EJS template without any sanitization or output encoding.
 * The template then renders it with <%- %> which outputs raw, unescaped HTML.
 */

'use strict';

// ============================================================
// Simulated product catalogue — static in-memory data
// Represents what a real app would fetch from a database
// ============================================================
const PRODUCTS = [
  { id: 1, name: 'Laptop Pro 15',        category: 'Electronics', price: '$1,299',  sku: 'EL-001' },
  { id: 2, name: 'Wireless Mouse',        category: 'Accessories', price: '$29',     sku: 'AC-001' },
  { id: 3, name: 'USB-C Hub 7-Port',      category: 'Accessories', price: '$49',     sku: 'AC-002' },
  { id: 4, name: 'Monitor 27" 4K',        category: 'Electronics', price: '$599',    sku: 'EL-002' },
  { id: 5, name: 'Mechanical Keyboard',   category: 'Accessories', price: '$89',     sku: 'AC-003' },
  { id: 6, name: 'Webcam 1080p',          category: 'Electronics', price: '$79',     sku: 'EL-003' },
  { id: 7, name: 'Standing Desk Mat',     category: 'Office',      price: '$39',     sku: 'OF-001' },
  { id: 8, name: 'Noise Cancelling Headphones', category: 'Electronics', price: '$249', sku: 'EL-004' }
];

/**
 * GET /reflected
 * Renders the ShopSphere search landing page.
 * No user input is processed here — this page is safe.
 */
function index(req, res) {
  res.render('reflected/index', {
    title: 'ShopSphere — Product Search',
    labId: '1.1',
    labName: 'Reflected XSS'
  });
}

/**
 * GET /reflected/search?q=QUERY
 *
 * Processes the search and renders results.
 *
 * ============================================================
 * ⚠️  INTENTIONAL VULNERABILITY — EDUCATIONAL PURPOSE ONLY
 * ============================================================
 * WHAT:    req.query.q is passed directly to the EJS template
 *          as the variable `searchQuery` without any processing.
 *
 * WHY BAD: The EJS template renders it with <%- searchQuery %>
 *          which outputs the raw string as HTML. If the string
 *          contains <script>...</script>, the browser will execute it.
 *
 * FIX:     Use <%= searchQuery %> in EJS (encodes HTML entities),
 *          or sanitize with a library like DOMPurify / sanitize-html.
 *          Output encoding converts:
 *            < → &lt;    > → &gt;    " → &quot;    ' → &#x27;
 *
 * CWE:     CWE-79 — Improper Neutralization of Input During Web Page Generation
 * OWASP:   A03:2021 — Injection
 * ============================================================
 */
function search(req, res) {
  // ⚠️  VULNERABLE: raw query string value, no sanitization
  const searchQuery = req.query.q || '';

  // Simulate a product search — simple case-insensitive string match
  // (In a real app this would be a database query)
  let results = [];
  if (searchQuery && !searchQuery.includes('<') && !searchQuery.includes('>')) {
    // Only do the string match for non-HTML input (to avoid false product hits)
    // The vulnerability is in the RENDERING, not in this search logic
    results = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Pass the RAW, UNSANITIZED searchQuery to the template
  // This is the vulnerability — the template will render this as raw HTML
  res.render('reflected/results', {
    title:       'Search Results — ShopSphere',
    labId:       '1.1',
    labName:     'Reflected XSS',
    searchQuery, // ⚠️  VULNERABLE: raw user input passed to template
    results,
    resultCount: results.length
  });
}

module.exports = { index, search };
