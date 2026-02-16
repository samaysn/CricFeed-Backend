const fs = require('fs');
const path = require('path');

// Cache for loaded data
let dataCache = null;

/**
 * Load all JSON data files into memory
 */
function loadData() {
  if (dataCache) {
    return dataCache;
  }

  try {
    const dataDir = path.join(__dirname, '../data');

    dataCache = {
      liveMatches: JSON.parse(fs.readFileSync(path.join(dataDir, 'live-matches.json'), 'utf8')),
      upcomingMatches: JSON.parse(fs.readFileSync(path.join(dataDir, 'upcoming-matches.json'), 'utf8')),
      matchResults: JSON.parse(fs.readFileSync(path.join(dataDir, 'match-results.json'), 'utf8')),
      newsArticles: JSON.parse(fs.readFileSync(path.join(dataDir, 'news-articles.json'), 'utf8')),
      videoHighlights: JSON.parse(fs.readFileSync(path.join(dataDir, 'video-highlights.json'), 'utf8')),
      bannerAds: JSON.parse(fs.readFileSync(path.join(dataDir, 'banner-ads.json'), 'utf8')),
      feedConfig: JSON.parse(fs.readFileSync(path.join(dataDir, 'feed-config.json'), 'utf8'))
    };

    console.log('✅ Data loaded successfully');
    console.log(`   - Live matches: ${dataCache.liveMatches.length}`);
    console.log(`   - Upcoming matches: ${dataCache.upcomingMatches.length}`);
    console.log(`   - Match results: ${dataCache.matchResults.length}`);
    console.log(`   - News articles: ${dataCache.newsArticles.length}`);
    console.log(`   - Video highlights: ${dataCache.videoHighlights.length}`);
    console.log(`   - Banner ads: ${dataCache.bannerAds.length}`);

    return dataCache;
  } catch (error) {
    console.error('❌ Error loading data files:', error.message);
    throw error;
  }
}

/**
 * Get all live matches
 */
function getLiveMatches() {
  const data = loadData();
  return data.liveMatches;
}

/**
 * Get all upcoming matches (sorted by startTime ascending)
 */
function getUpcomingMatches() {
  const data = loadData();
  return [...data.upcomingMatches].sort((a, b) =>
    new Date(a.startTime) - new Date(b.startTime)
  );
}

/**
 * Get all match results (sorted by completedAt descending)
 */
function getMatchResults() {
  const data = loadData();
  return [...data.matchResults].sort((a, b) =>
    new Date(b.completedAt) - new Date(a.completedAt)
  );
}

/**
 * Get news articles (optionally filtered by category)
 * @param {string} category - Optional category filter
 */
function getNewsArticles(category = null) {
  const data = loadData();
  let articles = [...data.newsArticles];

  if (category) {
    articles = articles.filter(article => article.category === category);
  }

  // Sort by publishedAt descending (newest first)
  return articles.sort((a, b) =>
    new Date(b.publishedAt) - new Date(a.publishedAt)
  );
}

/**
 * Get video highlights (optionally filtered by type)
 * @param {string} type - Optional type filter
 */
function getVideoHighlights(type = null) {
  const data = loadData();
  let videos = [...data.videoHighlights];

  if (type) {
    videos = videos.filter(video => video.type === type);
  }

  // Sort by uploadedAt descending (newest first)
  return videos.sort((a, b) =>
    new Date(b.uploadedAt) - new Date(a.uploadedAt)
  );
}

/**
 * Get random banner ads
 * @param {number} count - Number of ads to return
 */
function getBannerAds(count = 5) {
  const data = loadData();
  const ads = [...data.bannerAds];

  // Shuffle array
  for (let i = ads.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ads[i], ads[j]] = [ads[j], ads[i]];
  }

  return ads.slice(0, count);
}

/**
 * Get feed configuration
 */
function getFeedConfig() {
  const data = loadData();
  return data.feedConfig;
}

/**
 * Get match by ID (searches across live, upcoming, and results)
 * @param {number} matchId - Match ID to find
 */
function getMatchById(matchId) {
  const data = loadData();
  const id = parseInt(matchId);

  // Search in live matches
  let match = data.liveMatches.find(m => m.matchId === id);
  if (match) return { ...match, status: 'live' };

  // Search in upcoming matches
  match = data.upcomingMatches.find(m => m.matchId === id);
  if (match) return { ...match, status: 'upcoming' };

  // Search in match results
  match = data.matchResults.find(m => m.matchId === id);
  if (match) return { ...match, status: 'completed' };

  return null;
}

module.exports = {
  loadData,
  getLiveMatches,
  getUpcomingMatches,
  getMatchResults,
  getNewsArticles,
  getVideoHighlights,
  getBannerAds,
  getFeedConfig,
  getMatchById
};
