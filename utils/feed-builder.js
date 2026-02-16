const {
  getLiveMatches,
  getUpcomingMatches,
  getMatchResults,
  getNewsArticles,
  getVideoHighlights,
  getBannerAds,
  getFeedConfig
} = require('./data-loader');

/**
 * Create a standardized feed item
 * @param {string} type - Type of feed item
 * @param {Object} data - Data for the item
 * @param {number} priority - Priority for sorting
 * @param {number} timestamp - Timestamp for sorting
 * @returns {Object} - Standardized feed item
 */
function createFeedItem(type, data, priority, timestamp = null) {
  const ts = timestamp || Math.floor(Date.now() / 1000);

  // Generate unique ID based on type and data
  let id;
  switch (type) {
    case 'live_match':
      id = `live_match_${data.matchId}`;
      break;
    case 'upcoming_matches_carousel':
      id = 'carousel_upcoming_001';
      break;
    case 'match_result':
      id = `match_result_${data.matchId}`;
      break;
    case 'news_article':
      id = `news_${data.articleId}`;
      break;
    case 'video_highlight':
      id = `video_${data.videoId}`;
      break;
    case 'banner_ad':
      id = `ad_${data.adId}`;
      break;
    default:
      id = `item_${Date.now()}_${Math.random()}`;
  }

  return {
    type,
    id,
    timestamp: ts,
    priority,
    data
  };
}

/**
 * Sort feed items by priority (DESC) then timestamp (DESC)
 * @param {Array} items - Array of feed items
 * @returns {Array} - Sorted feed items
 */
function sortFeedItems(items) {
  return items.sort((a, b) => {
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }
    return b.timestamp - a.timestamp;
  });
}

/**
 * Build page 1 with special structure
 * @param {number} limit - Maximum items to return
 * @returns {Array} - Feed items for page 1
 */
function buildPage1(limit) {
  const feedItems = [];
  const config = getFeedConfig();
  const now = Math.floor(Date.now() / 1000);

  // Get data sources
  const liveMatches = getLiveMatches();
  const upcomingMatches = getUpcomingMatches();
  const matchResults = getMatchResults();
  const newsArticles = getNewsArticles();
  const videoHighlights = getVideoHighlights();
  const bannerAds = getBannerAds(3); // Get 3 ads for page 1

  let newsIndex = 0;
  let videoIndex = 0;
  let resultIndex = 0;
  let adIndex = 0;

  // Build feed according to page1 config
  for (const item of config.page1) {
    switch (item.type) {
      case 'live_match':
        if (liveMatches.length > 0) {
          feedItems.push(createFeedItem(
            'live_match',
            liveMatches[0],
            item.priority,
            now
          ));
        }
        break;

      case 'upcoming_matches_carousel':
        if (upcomingMatches.length > 0) {
          const previewMatches = upcomingMatches.slice(0, 5);
          feedItems.push(createFeedItem(
            'upcoming_matches_carousel',
            {
              title: 'Upcoming Matches',
              matches: previewMatches,
              totalCount: upcomingMatches.length,
              paginationEndpoint: '/api/matches/upcoming',
              viewAllText: `View All ${upcomingMatches.length} Matches`
            },
            item.priority,
            now - 100
          ));
        }
        break;

      case 'news_article':
        for (let i = 0; i < item.count && newsIndex < newsArticles.length; i++) {
          const article = newsArticles[newsIndex++];
          const articleTimestamp = Math.floor(new Date(article.publishedAt).getTime() / 1000);
          feedItems.push(createFeedItem(
            'news_article',
            article,
            item.priority,
            articleTimestamp
          ));
        }
        break;

      case 'video_highlight':
        for (let i = 0; i < item.count && videoIndex < videoHighlights.length; i++) {
          const video = videoHighlights[videoIndex++];
          const videoTimestamp = Math.floor(new Date(video.uploadedAt).getTime() / 1000);
          feedItems.push(createFeedItem(
            'video_highlight',
            video,
            item.priority,
            videoTimestamp
          ));
        }
        break;

      case 'match_result':
        for (let i = 0; i < item.count && resultIndex < matchResults.length; i++) {
          const result = matchResults[resultIndex++];
          const resultTimestamp = Math.floor(new Date(result.completedAt).getTime() / 1000);
          feedItems.push(createFeedItem(
            'match_result',
            result,
            item.priority,
            resultTimestamp
          ));
        }
        break;

      case 'banner_ad':
        if (adIndex < bannerAds.length) {
          const ad = bannerAds[adIndex++];
          feedItems.push(createFeedItem(
            'banner_ad',
            ad,
            item.priority,
            now - 200 - adIndex
          ));
        }
        break;
    }
  }

  // Sort items by priority and timestamp
  const sortedItems = sortFeedItems(feedItems);

  // Return up to limit items
  return sortedItems.slice(0, limit);
}

/**
 * Build page N (2+) with repeating pattern
 * @param {number} page - Page number
 * @param {number} limit - Maximum items to return
 * @returns {Array} - Feed items for page N
 */
function buildPageN(page, limit) {
  const feedItems = [];
  const config = getFeedConfig();
  const pattern = config.pageN.pattern;

  // Calculate offset based on page 1 content
  // Page 1 has special structure, page 2+ follows pattern
  const page1Config = config.page1;
  let page1Count = 0;
  for (const item of page1Config) {
    page1Count += item.count;
  }

  // Calculate offset for this page
  const pageOffset = page1Count + ((page - 2) * limit);

  // Get data sources (skip items already shown)
  const newsArticles = getNewsArticles();
  const videoHighlights = getVideoHighlights();
  const matchResults = getMatchResults();
  const bannerAds = getBannerAds(5); // Get fresh ads

  let newsSkip = 0;
  let videoSkip = 0;
  let resultSkip = 0;

  // Calculate how many of each type to skip based on page
  // This is a simplified approach - in production you'd track this more carefully
  for (let p = 1; p < page; p++) {
    if (p === 1) {
      // Count items from page 1
      for (const item of page1Config) {
        if (item.type === 'news_article') newsSkip += item.count;
        if (item.type === 'video_highlight') videoSkip += item.count;
        if (item.type === 'match_result') resultSkip += item.count;
      }
    } else {
      // Count items from previous pages with pattern
      for (const item of pattern) {
        if (item.type === 'news_article') newsSkip += item.count;
        if (item.type === 'video_highlight') videoSkip += item.count;
        if (item.type === 'match_result') resultSkip += item.count;
      }
    }
  }

  let itemCount = 0;
  let patternIndex = 0;
  let adIndex = 0;

  // Build feed following repeating pattern
  while (itemCount < limit) {
    const item = pattern[patternIndex % pattern.length];

    switch (item.type) {
      case 'news_article':
        for (let i = 0; i < item.count && itemCount < limit; i++) {
          if (newsSkip < newsArticles.length) {
            const article = newsArticles[newsSkip++];
            const articleTimestamp = Math.floor(new Date(article.publishedAt).getTime() / 1000);
            feedItems.push(createFeedItem(
              'news_article',
              article,
              70,
              articleTimestamp
            ));
            itemCount++;
          }
        }
        break;

      case 'video_highlight':
        for (let i = 0; i < item.count && itemCount < limit; i++) {
          if (videoSkip < videoHighlights.length) {
            const video = videoHighlights[videoSkip++];
            const videoTimestamp = Math.floor(new Date(video.uploadedAt).getTime() / 1000);
            feedItems.push(createFeedItem(
              'video_highlight',
              video,
              80,
              videoTimestamp
            ));
            itemCount++;
          }
        }
        break;

      case 'match_result':
        for (let i = 0; i < item.count && itemCount < limit; i++) {
          if (resultSkip < matchResults.length) {
            const result = matchResults[resultSkip++];
            const resultTimestamp = Math.floor(new Date(result.completedAt).getTime() / 1000);
            feedItems.push(createFeedItem(
              'match_result',
              result,
              60,
              resultTimestamp
            ));
            itemCount++;
          }
        }
        break;

      case 'banner_ad':
        if (adIndex < bannerAds.length && itemCount < limit) {
          const ad = bannerAds[adIndex++];
          feedItems.push(createFeedItem(
            'banner_ad',
            ad,
            50,
            Math.floor(Date.now() / 1000) - 200 - adIndex
          ));
          itemCount++;
        }
        break;
    }

    patternIndex++;

    // Safety break if we run out of content
    if (newsSkip >= newsArticles.length &&
        videoSkip >= videoHighlights.length &&
        resultSkip >= matchResults.length) {
      break;
    }
  }

  // Sort items by priority and timestamp
  return sortFeedItems(feedItems);
}

/**
 * Build feed for any page
 * @param {number} page - Page number
 * @param {number} limit - Maximum items to return
 * @returns {Array} - Feed items
 */
function buildFeed(page, limit) {
  if (page === 1) {
    return buildPage1(limit);
  } else {
    return buildPageN(page, limit);
  }
}

module.exports = {
  buildFeed,
  createFeedItem,
  sortFeedItems
};
