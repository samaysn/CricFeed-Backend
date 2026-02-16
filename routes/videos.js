const express = require('express');
const router = express.Router();
const { getVideoHighlights } = require('../utils/data-loader');
const { validatePaginationParams, paginate } = require('../utils/pagination');

/**
 * GET /api/videos
 * Get video highlights with pagination
 * Optional query param: type (highlights, interviews, analysis, funny_moments, press_conference)
 */
router.get('/', (req, res) => {
  try {
    // Validate and extract pagination params
    const { page, limit } = validatePaginationParams(
      req.query.page,
      req.query.limit,
      50
    );

    // Get type filter (optional)
    const type = req.query.type || null;

    // Validate type if provided
    const validTypes = [
      'highlights',
      'interviews',
      'analysis',
      'funny_moments',
      'press_conference'
    ];

    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        error: {
          message: 'Invalid video type',
          code: 'INVALID_TYPE',
          validTypes: validTypes
        }
      });
    }

    // Get video highlights (filtered if type provided)
    const allVideos = getVideoHighlights(type);

    // Paginate
    const result = paginate(allVideos, page, limit);

    res.json({
      videos: result.data,
      pagination: result.pagination,
      ...(type && { filter: { type } })
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch videos',
        code: 'VIDEOS_FETCH_ERROR'
      }
    });
  }
});

module.exports = router;
