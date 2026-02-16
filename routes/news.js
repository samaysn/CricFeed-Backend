const express = require('express');
const router = express.Router();
const { getNewsArticles } = require('../utils/data-loader');
const { validatePaginationParams, paginate } = require('../utils/pagination');

/**
 * GET /api/news
 * Get news articles with pagination
 * Optional query param: category (cricket_news, injury_update, transfer_news, opinion, match_preview, match_review)
 */
router.get('/', (req, res) => {
  try {
    // Validate and extract pagination params
    const { page, limit } = validatePaginationParams(
      req.query.page,
      req.query.limit,
      50
    );

    // Get category filter (optional)
    const category = req.query.category || null;

    // Validate category if provided
    const validCategories = [
      'cricket_news',
      'injury_update',
      'transfer_news',
      'opinion',
      'match_preview',
      'match_review'
    ];

    if (category && !validCategories.includes(category)) {
      return res.status(400).json({
        error: {
          message: 'Invalid category',
          code: 'INVALID_CATEGORY',
          validCategories: validCategories
        }
      });
    }

    // Get news articles (filtered if category provided)
    const allArticles = getNewsArticles(category);

    // Paginate
    const result = paginate(allArticles, page, limit);

    res.json({
      articles: result.data,
      pagination: result.pagination,
      ...(category && { filter: { category } })
    });
  } catch (error) {
    console.error('Error fetching news articles:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch news articles',
        code: 'NEWS_FETCH_ERROR'
      }
    });
  }
});

module.exports = router;
