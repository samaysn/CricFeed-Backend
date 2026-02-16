# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a production-realistic Express.js backend that serves a cricket app multi-feed. The backend provides:
- Mixed content types (live matches, news, videos, ads)
- Vertical pagination for the main feed
- Horizontal pagination for nested carousels (e.g., "Upcoming Matches" section)
- CORS support for Android client development

**Important**: All data is stored in JSON files in the `data/` directory - no database is used.

## Tech Stack

- **Node.js** (v18+)
- **Express.js** (^4.18.0)
- **cors** (^2.8.5) - For Android client access
- **morgan** (^1.10.0) - HTTP request logger

## Development Commands

```bash
# Install dependencies
npm install

# Start server (production mode)
npm start

# Start with auto-reload (development mode)
npm run dev

# Test server health
curl http://localhost:3000/health

# Test main feed
curl http://localhost:3000/api/feed/home?page=1&limit=20
```

Server runs on `http://localhost:3000` by default (configurable via PORT env variable).

## Architecture

### Directory Structure

```
Backend/
├── server.js                 # Main Express app entry point
├── data/                     # JSON data files (loaded at startup)
│   ├── live-matches.json     # 2-3 live matches
│   ├── upcoming-matches.json # 50+ upcoming matches
│   ├── match-results.json    # 30+ completed matches
│   ├── news-articles.json    # 100+ news articles
│   ├── video-highlights.json # 50+ videos
│   ├── banner-ads.json       # 20+ banner ads
│   └── feed-config.json      # Feed composition rules
├── routes/                   # API route handlers
│   ├── feed.js               # Main feed endpoint
│   ├── matches.js            # Match-specific endpoints
│   ├── news.js               # News-specific endpoints
│   └── videos.js             # Video-specific endpoints
└── utils/                    # Helper modules
    ├── pagination.js         # Pagination helpers
    ├── feed-builder.js       # Feed composition logic
    └── data-loader.js        # Load and cache JSON files
```

### Core Components

**1. Feed Builder (`utils/feed-builder.js`)**
- Composes the main feed from multiple data sources
- Page 1 has special structure: Live match (priority 100) → Upcoming carousel (priority 90) → Mixed content
- Page 2+ follows repeating pattern: 5 news → 2 videos → 1 result → 1 ad
- Sorts items by priority DESC, then timestamp DESC
- Injects banner ads every 7-10 items

**2. Pagination Helper (`utils/pagination.js`)**
- Returns pagination metadata: currentPage, totalPages, totalItems, hasNext, hasPrevious
- Used for all endpoints (main feed, matches, news, videos)

**3. Data Loader (`utils/data-loader.js`)**
- Loads JSON files once at startup and caches in memory
- Provides helper functions to access and filter data

## API Endpoints

### Main Feed (Vertical Pagination)
- `GET /api/feed/home?page=1&limit=20`
- Returns mixed content types with pagination
- Page 1: Live matches + upcoming carousel + mixed content
- Page 2+: Repeating pattern (no live matches or carousels)

### Matches
- `GET /api/matches/live` - Current live matches (1-3 typically)
- `GET /api/matches/upcoming?page=1&limit=10` - Horizontal pagination for upcoming matches
- `GET /api/matches/results?page=1&limit=10` - Horizontal pagination for match results
- `GET /api/matches/:matchId` - Single match details

### News
- `GET /api/news?page=1&limit=20` - News articles feed
- `GET /api/news?category=injury_update&page=1` - Filter by category
- Categories: `cricket_news`, `injury_update`, `transfer_news`, `opinion`, `match_preview`, `match_review`

### Videos
- `GET /api/videos?page=1&limit=20` - Video highlights feed
- `GET /api/videos?type=highlights&page=1` - Filter by type
- Types: `highlights`, `interviews`, `analysis`, `funny_moments`, `press_conference`

### Ads
- `GET /api/ads/banners` - Returns 5 random banner ads (simulates ad rotation)

### Health Check
- `GET /health` - Server status check

## Critical Implementation Details

### Feed Composition Rules

**Page 1 (Special Structure):**
1. 1 Live Match (if available) - priority 100
2. 1 Upcoming Matches Carousel - priority 90
3. 2-3 News Articles - priority 70
4. 1 Banner Ad - priority 50
5. 1-2 Video Highlights - priority 80
6. 1-2 Match Results - priority 60
7. Mix of more news/videos/ads to fill the page

**Page 2+ (Repeating Pattern):**
- No live matches (only on page 1)
- No carousels (only on page 1)
- Pattern: 5 news → 2 videos → 1 result → 1 ad (repeat)
- Inject 1 banner ad every 7-10 items

### Sorting and Timestamps

- **Feed items**: Sort by priority DESC, then timestamp DESC
- **Upcoming matches**: Sort by startTime ASC (soonest first)
- **Match results**: Sort by completedAt DESC (most recent first)
- **News articles**: Sort by publishedAt DESC (newest first)
- **Videos**: Sort by uploadedAt DESC (newest first)

### Data Requirements

Each data file must have sufficient content:
- **live-matches.json**: 2-3 matches with different states (LIVE, INNINGS_BREAK, LUNCH, etc.)
- **upcoming-matches.json**: 50+ matches spanning next 2-4 weeks
- **match-results.json**: 30+ completed matches
- **news-articles.json**: 100+ articles with diverse categories
- **video-highlights.json**: 50+ videos with various types
- **banner-ads.json**: 20+ ads for rotation

### Pagination Metadata

All paginated endpoints must return consistent pagination metadata:
```json
{
  "pagination": {
    "currentPage": 1,
    "totalPages": 25,
    "totalItems": 500,
    "itemsPerPage": 20,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### CORS Configuration

Must allow all origins for Android development:
```javascript
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Error Handling

- Validate page/limit parameters (limit max: 50)
- Return empty arrays for out-of-bounds pages (don't error)
- Proper 404 responses for unknown endpoints
- Global error handler for 500 errors

## Android Client Integration

For Android emulator:
- Base URL: `http://10.0.2.2:3000/api/`

For physical device:
- Base URL: `http://192.168.1.X:3000/api/` (replace X with host machine's local IP)

## Data Generation Guidelines

When creating or modifying data files:

**Images**:
- News/Videos: Use `https://picsum.photos/seed/{uniqueId}/400/300`
- Video thumbnails: Use `https://picsum.photos/seed/video{id}/640/360`
- Banner ads: Use `https://picsum.photos/seed/ad{id}/800/200`
- Author avatars: Use `https://i.pravatar.cc/150?u={authorName}`

**Timestamps**:
- Live matches: Current time or within last 6 hours
- News (page 1): Last 24 hours
- News (page 2+): Last 7-30 days
- Videos: Last 7 days
- Match results: Last 14 days
- Upcoming matches: Tomorrow to +30 days

**IDs**:
- Must be unique across all types
- Prefix with type: `live_match_12345`, `news_5001`, `video_801`, `ad_001`

**Realistic Values**:
- News view counts: 10,000 - 500,000
- Video views: 50,000 - 5,000,000
- Read time: 2-5 minutes

## Performance Considerations

- Load all JSON files once at server startup and cache in memory
- Target response time: <50ms for typical requests
- Use morgan for request logging to monitor performance
- No database connections or external API calls needed

## Testing

Verify these scenarios:
1. Page 1 contains live match and carousel
2. Page 2+ does NOT contain live match or carousel
3. Horizontal pagination works correctly (upcoming matches, results)
4. Feed items are properly sorted (priority DESC, then timestamp DESC)
5. Banner ads rotate on each request
6. Empty results return proper pagination metadata with empty arrays
7. Category/type filters work correctly
8. Out-of-bounds pages return empty arrays (not errors)
