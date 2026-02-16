# CricFeed Backend Implementation Plan

This document outlines the step-by-step plan to build the complete CricFeed backend as specified in MULTI_FEED_BACKEND.md.

## Current Status
✅ Basic Express server with health endpoint created
✅ Dependencies installed (express, cors, morgan)

## Implementation Phases

---

## Phase 1: Project Structure Setup

### 1.1 Create Directory Structure
Create the following folders:
- `data/` - Store all JSON data files
- `routes/` - API route handlers
- `utils/` - Helper modules

**Files to create:**
- `data/` directory
- `routes/` directory
- `utils/` directory

---

## Phase 2: Data Files Creation

### 2.1 Create `data/live-matches.json`
**Requirements:**
- 2-3 live matches with varying states (LIVE, INNINGS_BREAK, LUNCH, TEA, STUMPS)
- Include detailed match data: teams, scores, overs, run rates
- Include player stats: current batsmen, current bowler, last wicket
- Include recent balls array
- Timestamps should be current or within last 6 hours

**Fields needed:**
- matchId, title, venue, status, matchType, seriesName
- team1, team2 (with name, shortName, logo, score, overs, runRate)
- liveText, currentBatsmen[], currentBowler, lastWicket, recentBalls[], startedAt

### 2.2 Create `data/upcoming-matches.json`
**Requirements:**
- 50+ upcoming matches
- Dates spanning next 2-4 weeks
- Mix of Test, ODI, T20I matches
- Use real team names (India, Australia, England, Pakistan, etc.)
- Sort by startTime ascending (soonest first)

**Fields needed:**
- matchId, title, venue, startTime, matchType, seriesName
- team1, team2 (with name, shortName, logo)
- isNotificationSet (boolean)

### 2.3 Create `data/match-results.json`
**Requirements:**
- 30+ completed matches
- Include match results and player of the match
- Timestamps within last 14 days
- Sort by completedAt descending (most recent first)

**Fields needed:**
- matchId, title, venue, result, matchType, seriesName, completedAt
- team1, team2 (with name, shortName, logo, scores[])
- playerOfMatch (with name, image)

### 2.4 Create `data/news-articles.json`
**Requirements:**
- 100+ news articles
- Categories: cricket_news, injury_update, transfer_news, opinion, match_preview, match_review
- Use https://picsum.photos for images: `https://picsum.photos/seed/{uniqueId}/400/300`
- Use https://i.pravatar.cc for avatars: `https://i.pravatar.cc/150?u={authorName}`
- Timestamps within last 30 days
- View counts: 10,000 - 500,000
- Sort by publishedAt descending

**Fields needed:**
- articleId, headline, summary, imageUrl, publishedAt, category, tags[], readTimeMinutes, viewCount
- author (with name, avatar)

### 2.5 Create `data/video-highlights.json`
**Requirements:**
- 50+ videos
- Types: highlights, interviews, analysis, funny_moments, press_conference
- Use picsum for thumbnails: `https://picsum.photos/seed/video{id}/640/360`
- Duration: 2-15 minutes (provide both duration string and durationSeconds)
- Views: 50,000 - 5,000,000
- Timestamps within last 7 days
- Sort by uploadedAt descending

**Fields needed:**
- videoId, title, description, thumbnail, duration, durationSeconds, views, uploadedAt, videoUrl, type
- matchContext (with matchId, title)

### 2.6 Create `data/banner-ads.json`
**Requirements:**
- 20+ banner ads
- Sponsors: Dream11, CRED, MPL, PayTM, PhonePe, Swiggy, Zomato, Flipkart, Amazon
- Use picsum for images: `https://picsum.photos/seed/ad{id}/800/200`
- Include tracking URLs (mock)

**Fields needed:**
- adId, title, subtitle, imageUrl, deepLink, sponsor, impressionTrackingUrl, clickTrackingUrl, priority

### 2.7 Create `data/feed-config.json`
**Requirements:**
- Define page 1 structure (live match, carousel, mixed content)
- Define page N repeating pattern
- Specify content types, counts, and priorities

**Structure:**
```json
{
  "page1": [ /* array of content type configs */ ],
  "pageN": { "pattern": [ /* repeating pattern */ ] }
}
```

---

## Phase 3: Utility Modules

### 3.1 Create `utils/data-loader.js`
**Purpose:** Load and cache JSON files at startup

**Functions to implement:**
- `loadData()` - Load all JSON files into memory
- `getLiveMatches()` - Return live matches array
- `getUpcomingMatches()` - Return upcoming matches array
- `getMatchResults()` - Return match results array
- `getNewsArticles(category?)` - Return news articles (optionally filtered)
- `getVideoHighlights(type?)` - Return videos (optionally filtered)
- `getBannerAds()` - Return random 5 ads
- `getFeedConfig()` - Return feed configuration

**Implementation notes:**
- Use `require()` to load JSON files
- Cache in memory for fast access
- Handle file not found errors gracefully

### 3.2 Create `utils/pagination.js`
**Purpose:** Helper functions for pagination

**Functions to implement:**
- `paginate(array, page, limit)` - Returns paginated data with metadata
  - Returns: `{ data: [], pagination: { currentPage, totalPages, totalItems, itemsPerPage, hasNext, hasPrevious } }`
- `validatePaginationParams(page, limit, maxLimit)` - Validate and sanitize pagination params

**Implementation notes:**
- Default page: 1
- Default limit: 20
- Max limit: 50 (configurable)
- Handle negative values
- Handle non-numeric values

### 3.3 Create `utils/feed-builder.js`
**Purpose:** Build the main feed from multiple data sources

**Functions to implement:**
- `buildFeed(page, limit)` - Main function to compose feed
- `buildPage1(limit)` - Special structure for page 1
- `buildPageN(page, limit)` - Repeating pattern for page 2+
- `createFeedItem(type, data, priority, timestamp)` - Create standardized feed item structure
- `sortFeedItems(items)` - Sort by priority DESC, then timestamp DESC

**Implementation notes:**
- Page 1: Include live match + carousel + mixed content
- Page 2+: Repeating pattern (5 news, 2 videos, 1 result, 1 ad)
- Inject ads every 7-10 items
- Generate unique IDs prefixed with type (e.g., `live_match_12345`)
- Use current timestamp or recent timestamps

---

## Phase 4: Route Handlers

### 4.1 Create `routes/feed.js`
**Endpoints:**
- `GET /home` - Main feed with vertical pagination

**Implementation:**
- Extract and validate `page` and `limit` query params
- Call `buildFeed(page, limit)` from feed-builder
- Return JSON response with feed items and pagination metadata

### 4.2 Create `routes/matches.js`
**Endpoints:**
- `GET /live` - All live matches (no pagination)
- `GET /upcoming` - Upcoming matches with horizontal pagination
- `GET /results` - Match results with horizontal pagination
- `GET /:matchId` - Single match details

**Implementation:**
- For `/live`: Return all live matches from data-loader
- For `/upcoming` and `/results`: Use pagination helper
- For `/:matchId`: Search across live, upcoming, and results data

### 4.3 Create `routes/news.js`
**Endpoints:**
- `GET /` - News articles feed with pagination
- Support `category` query param for filtering

**Implementation:**
- Extract pagination params
- Extract optional `category` filter
- Get news from data-loader (filtered if category provided)
- Apply pagination
- Return articles with pagination metadata

### 4.4 Create `routes/videos.js`
**Endpoints:**
- `GET /` - Video highlights feed with pagination
- Support `type` query param for filtering

**Implementation:**
- Extract pagination params
- Extract optional `type` filter
- Get videos from data-loader (filtered if type provided)
- Apply pagination
- Return videos with pagination metadata

### 4.5 Create `routes/ads.js`
**Endpoints:**
- `GET /banners` - Return 5 random banner ads

**Implementation:**
- Get all ads from data-loader
- Randomly select 5 ads (simulates ad rotation)
- Return ads array with count

---

## Phase 5: Server Integration

### 5.1 Update `server.js`
**Tasks:**
- Import all route modules
- Mount routes:
  - `/api/feed` -> feedRoutes
  - `/api/matches` -> matchRoutes
  - `/api/news` -> newsRoutes
  - `/api/videos` -> videoRoutes
  - `/api/ads` -> adsRoutes
- Keep existing health check at `/`
- Add 404 handler for unknown routes
- Add global error handler
- Initialize data loader on startup

**Error handling:**
- 404: Return `{ error: { message: 'Endpoint not found', code: 'NOT_FOUND', path: req.path } }`
- 500: Return `{ error: { message: 'Internal server error', code: 'SERVER_ERROR' } }`

---

## Phase 6: Testing

### 6.1 Manual Testing Checklist

**Health Check:**
- [ ] `GET /` returns status OK

**Main Feed:**
- [ ] `GET /api/feed/home?page=1&limit=20` returns 20 items
- [ ] Page 1 includes live match (if available)
- [ ] Page 1 includes upcoming matches carousel
- [ ] `GET /api/feed/home?page=2&limit=20` does NOT include live match or carousel
- [ ] Feed items are sorted correctly (priority DESC, timestamp DESC)
- [ ] Pagination metadata is correct

**Matches:**
- [ ] `GET /api/matches/live` returns live matches
- [ ] `GET /api/matches/upcoming?page=1&limit=10` returns 10 upcoming matches
- [ ] `GET /api/matches/upcoming?page=2&limit=10` returns next 10 matches
- [ ] `GET /api/matches/results?page=1&limit=10` returns 10 results
- [ ] Pagination works correctly for all endpoints

**News:**
- [ ] `GET /api/news?page=1&limit=20` returns 20 news articles
- [ ] `GET /api/news?category=injury_update` filters by category
- [ ] Pagination works correctly

**Videos:**
- [ ] `GET /api/videos?page=1&limit=20` returns 20 videos
- [ ] `GET /api/videos?type=highlights` filters by type
- [ ] Pagination works correctly

**Ads:**
- [ ] `GET /api/ads/banners` returns 5 random ads
- [ ] Multiple requests return different ads (rotation)

**Edge Cases:**
- [ ] Out-of-bounds page returns empty array with correct pagination
- [ ] Invalid page/limit values are handled gracefully
- [ ] Unknown endpoints return 404
- [ ] Server errors return 500

### 6.2 CORS Testing
- [ ] Server responds with CORS headers
- [ ] Android emulator can connect to server

---

## Phase 7: Documentation

### 7.1 Create README.md
**Include:**
- Project overview
- Setup instructions
- Available endpoints with examples
- Android client integration guide
- Testing commands

---

## Implementation Order (Recommended)

1. ✅ **Phase 1:** Create directory structure
2. **Phase 2:** Create all data files (can be done in parallel)
3. **Phase 3.1:** Create data-loader utility (needed by others)
4. **Phase 3.2:** Create pagination utility
5. **Phase 3.3:** Create feed-builder utility
6. **Phase 4:** Create route handlers (can be done in parallel after Phase 3)
7. **Phase 5:** Integrate routes into server.js
8. **Phase 6:** Test all endpoints
9. **Phase 7:** Create README.md

---

## Success Criteria

The project is complete when:
- ✅ All 6 data files exist with required volume of data
- ✅ All 3 utility modules are functional
- ✅ All 4 route handlers are implemented
- ✅ Server starts without errors
- ✅ All endpoints return correct data structure
- ✅ Pagination works correctly (both vertical and horizontal)
- ✅ Page 1 has special structure (live match + carousel)
- ✅ Page 2+ follows repeating pattern
- ✅ CORS is enabled
- ✅ Error handling works for edge cases
- ✅ All manual tests pass

---

## Notes

- **Data realism matters:** Use proper timestamps, realistic view counts, varied content
- **IDs must be unique:** Prefix with type to avoid collisions
- **Pagination consistency:** Same page should return same results (within a session)
- **Performance:** Target <50ms response time
- **Ad rotation:** Ads should rotate on each request
- **No database:** Everything in JSON files, loaded at startup

---

## Estimated Effort

- Phase 1: 5 minutes
- Phase 2: 2-3 hours (data creation is time-consuming)
- Phase 3: 1 hour
- Phase 4: 1 hour
- Phase 5: 30 minutes
- Phase 6: 1 hour
- Phase 7: 30 minutes

**Total: ~6-7 hours**

---

## Next Steps

Start with **Phase 1** (directory structure), then move to **Phase 2** (data files). The data files can be created in parallel if needed.
