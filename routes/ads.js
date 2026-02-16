const express = require('express');
const router = express.Router();
const { getBannerAds } = require('../utils/data-loader');

/**
 * GET /api/ads/banners
 * Get random banner ads (simulates ad rotation)
 */
router.get('/banners', (req, res) => {
  try {
    // Get 5 random banner ads
    const banners = getBannerAds(5);

    res.json({
      banners: banners,
      count: banners.length
    });
  } catch (error) {
    console.error('Error fetching banner ads:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch banner ads',
        code: 'ADS_FETCH_ERROR'
      }
    });
  }
});

module.exports = router;
