const express = require('express');
const router = express.Router();
const { buildFeed } = require('../utils/feed-builder');
const { validatePaginationParams } = require('../utils/pagination');

/**
 * GET /api/feed/home
 * Main feed with vertical pagination
 */
router.get('/home', (req, res) => {
  try {
    // Validate and extract pagination params
    const { page, limit } = validatePaginationParams(
      req.query.page,
      req.query.limit,
      50
    );

    // Build feed for the requested page
    const feedItems = buildFeed(page, limit);

    // Calculate total items (approximate for multi-source feed)
    // In a real app, you'd track this more accurately
    const estimatedTotalItems = 500;
    const totalPages = Math.ceil(estimatedTotalItems / limit);
    const isSpecialPage = page === 1;
    // Build response
    const response = {
      feed: feedItems,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalItems: estimatedTotalItems,
        itemsPerPage: limit,
        hasNext: feedItems.length > 0,
        hasPrevious: page > 1,
        isSpecialPage
      },
      meta: {
        generatedAt: new Date().toISOString(),
        version: '1.0'
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Error building feed:', error);
    res.status(500).json({
      error: {
        message: 'Failed to build feed',
        code: 'FEED_BUILD_ERROR'
      }
    });
  }
});

module.exports = router;
