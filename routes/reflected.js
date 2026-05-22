const express = require('express');

const router = express.Router();

const products = require('../data/products');
const recentSearches = require('../data/recentSearches');

/* ======================================================
   Landing Page
====================================================== */

router.get('/', (req, res) => {

  res.render('reflected/index', {

    title: 'ShopSphere Portal',

    products,
    recentSearches

  });

});

/* ======================================================
   Search Route
====================================================== */

router.get('/search', (req, res) => {

  const {
    product,
    sku,
    category,
    minPrice,
    maxPrice,
    sort
  } = req.query;

  let results = [...products];

  /* Product Search */
  if (product) {

    results = results.filter(item =>
      item.name.toLowerCase().includes(
        product.toLowerCase()
      )
    );

  }

  /* SKU Search */
  if (sku) {

    results = results.filter(item =>
      item.sku.toLowerCase().includes(
        sku.toLowerCase()
      )
    );

  }

  /* Category */
  if (category) {

    results = results.filter(item =>
      item.category === category
    );

  }

  /* Minimum Price */
  if (minPrice) {

    results = results.filter(item =>
      item.price >= Number(minPrice)
    );

  }

  /* Maximum Price */
  if (maxPrice) {

    results = results.filter(item =>
      item.price <= Number(maxPrice)
    );

  }

  /* Sorting */
  if (sort === 'price_low') {

    results.sort((a, b) => a.price - b.price);

  }

  if (sort === 'price_high') {

    results.sort((a, b) => b.price - a.price);

  }

  res.render('reflected/results', {

    title: 'Search Results',

    /* INTENTIONALLY VULNERABLE */
    product,

    results,

    recentSearches

  });

});

/* ======================================================
   Internal Reporting Endpoint
====================================================== */

router.get('/internal/reporting/v2', (req, res) => {

  const { key } = req.query;

  if (key === 'A7F29-KD92-LX11') {

    return res.render('reflected/report', {

      title: 'Internal Analyst Report',

      flag: 'XSS{r3fl3ct10n_bec4m3_3x3cut10n}'

    });

  }

  return res
    .status(403)
    .render('reflected/access-denied', {

      title: 'Access Denied'

    });

});

module.exports = router;