const express = require('express');
const router = express.Router();
const {
  getLiveMatches,
  getUpcomingMatches,
  getMatchResults,
  getMatchById
} = require('../utils/data-loader');
const { validatePaginationParams, paginate } = require('../utils/pagination');

/**
 * GET /api/matches/live
 * Get all live matches (no pagination)
 */
router.get('/live', (req, res) => {
  try {
    const liveMatches = getLiveMatches();

    res.json({
      liveMatches: liveMatches,
      count: liveMatches.length
    });
  } catch (error) {
    console.error('Error fetching live matches:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch live matches',
        code: 'LIVE_MATCHES_ERROR'
      }
    });
  }
});

/**
 * GET /api/matches/upcoming
 * Get upcoming matches with horizontal pagination
 */
router.get('/upcoming', (req, res) => {
  try {
    // Validate and extract pagination params
    const { page, limit } = validatePaginationParams(
      req.query.page,
      req.query.limit,
      20
    );

    // Get all upcoming matches (sorted by startTime)
    const allMatches = getUpcomingMatches();

    // Paginate
    const result = paginate(allMatches, page, limit);

    res.json({
      matches: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error fetching upcoming matches:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch upcoming matches',
        code: 'UPCOMING_MATCHES_ERROR'
      }
    });
  }
});

/**
 * GET /api/matches/results
 * Get match results with horizontal pagination
 */
router.get('/results', (req, res) => {
  try {
    // Validate and extract pagination params
    const { page, limit } = validatePaginationParams(
      req.query.page,
      req.query.limit,
      20
    );

    // Get all match results (sorted by completedAt)
    const allResults = getMatchResults();

    // Paginate
    const result = paginate(allResults, page, limit);

    res.json({
      results: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error fetching match results:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch match results',
        code: 'MATCH_RESULTS_ERROR'
      }
    });
  }
});

/**
 * GET /api/matches/:matchId
 * Get single match details by ID
 */
router.get('/:matchId', (req, res) => {
  try {
    const matchId = req.params.matchId;
    const match = getMatchById(matchId);

    if (!match) {
      return res.status(404).json({
        error: {
          message: 'Match not found',
          code: 'MATCH_NOT_FOUND',
          matchId: matchId
        }
      });
    }

    res.json({
      match: match
    });
  } catch (error) {
    console.error('Error fetching match:', error);
    res.status(500).json({
      error: {
        message: 'Failed to fetch match details',
        code: 'MATCH_FETCH_ERROR'
      }
    });
  }
});

module.exports = router;
