# CricFeed Backend API

A production-realistic Express.js backend that serves a cricket app multi-feed with mixed content types, vertical and horizontal pagination, and realistic dummy data.

## 🚀 Features

- **Multi-type feed** - Live matches, news, videos, ads, match results
- **Vertical pagination** - Main feed with page-by-page navigation
- **Horizontal pagination** - Nested carousels (upcoming matches, results, etc.)
- **CORS enabled** - Ready for Android/mobile development
- **Realistic data** - 100+ items across multiple content types
- **Fast responses** - All data loaded in memory at startup

## 📋 Quick Start

### Install Dependencies
```bash
npm install
```

### Start Server
```bash
# Production mode
npm start

# Development mode (auto-reload)
npm run dev
```

Server runs on **http://localhost:3000** by default.

## 🔌 API Endpoints

### Health Check
```bash
GET /
```
Returns server status and list of available endpoints.

### Main Feed (Vertical Pagination)
```bash
GET /api/feed/home?page=1&limit=20
```
**Query Parameters:**
- `page` (default: 1) - Page number
- `limit` (default: 20, max: 50) - Items per page

**Response:**
- Page 1: Live match + upcoming carousel + mixed content
- Page 2+: Repeating pattern (news, videos, results, ads)
- Items sorted by priority (DESC) then timestamp (DESC)

### Live Matches
```bash
GET /api/matches/live
```
Returns all currently live matches (no pagination).

### Upcoming Matches (Horizontal Pagination)
```bash
GET /api/matches/upcoming?page=1&limit=10
```
**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20, max: 20)

Returns upcoming matches sorted by start time (soonest first).

### Match Results (Horizontal Pagination)
```bash
GET /api/matches/results?page=1&limit=10
```
Returns completed matches sorted by completion time (most recent first).

### Single Match Details
```bash
GET /api/matches/:matchId
```
Returns details for a specific match by ID.

### News Articles
```bash
GET /api/news?page=1&limit=20&category=cricket_news
```
**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20, max: 50)
- `category` (optional) - Filter by category

**Valid Categories:**
- `cricket_news`
- `injury_update`
- `transfer_news`
- `opinion`
- `match_preview`
- `match_review`

### Video Highlights
```bash
GET /api/videos?page=1&limit=20&type=highlights
```
**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20, max: 50)
- `type` (optional) - Filter by type

**Valid Types:**
- `highlights`
- `interviews`
- `analysis`
- `funny_moments`
- `press_conference`

### Banner Ads
```bash
GET /api/ads/banners
```
Returns 5 random banner ads (simulates ad rotation).

## 📱 Android Client Integration

### For Android Emulator
```kotlin
val retrofit = Retrofit.Builder()
    .baseUrl("http://10.0.2.2:3000/api/")  // Emulator alias for localhost
    .addConverterFactory(GsonConverterFactory.create())
    .build()
```

### For Physical Device
Use your computer's local IP address:
```kotlin
val retrofit = Retrofit.Builder()
    .baseUrl("http://192.168.1.X:3000/api/")  // Replace X with your IP
    .addConverterFactory(GsonConverterFactory.create())
    .build()
```

Find your IP:
- **Mac/Linux:** `ifconfig | grep inet`
- **Windows:** `ipconfig`

## 🧪 Testing Examples

```bash
# Test health
curl http://localhost:3000/

# Test main feed (page 1)
curl http://localhost:3000/api/feed/home?page=1&limit=5

# Test main feed (page 2)
curl http://localhost:3000/api/feed/home?page=2&limit=5

# Test live matches
curl http://localhost:3000/api/matches/live

# Test upcoming matches with pagination
curl http://localhost:3000/api/matches/upcoming?page=1&limit=5

# Test news with category filter
curl http://localhost:3000/api/news?category=injury_update

# Test videos with type filter
curl http://localhost:3000/api/videos?type=highlights&limit=5

# Test single match by ID
curl http://localhost:3000/api/matches/12345

# Test banner ads
curl http://localhost:3000/api/ads/banners
```

## 📊 Data Summary

| Data Type | Count | Description |
|-----------|-------|-------------|
| Live Matches | 3 | Active cricket matches |
| Upcoming Matches | 20 | Future matches (Feb-Mar 2026) |
| Match Results | 15 | Completed matches |
| News Articles | 30 | Cricket news and updates |
| Video Highlights | 25 | Match highlights and interviews |
| Banner Ads | 12 | Advertisement banners |

## 🏗️ Project Structure

```
Backend/
├── server.js              # Main Express server
├── package.json           # Dependencies and scripts
├── data/                  # JSON data files
│   ├── live-matches.json
│   ├── upcoming-matches.json
│   ├── match-results.json
│   ├── news-articles.json
│   ├── video-highlights.json
│   ├── banner-ads.json
│   └── feed-config.json
├── routes/                # API route handlers
│   ├── feed.js           # Main feed endpoint
│   ├── matches.js        # Match endpoints
│   ├── news.js           # News endpoints
│   ├── videos.js         # Video endpoints
│   └── ads.js            # Ads endpoint
└── utils/                 # Helper modules
    ├── data-loader.js    # Load and cache JSON files
    ├── pagination.js     # Pagination helpers
    └── feed-builder.js   # Feed composition logic
```

## 🎯 Key Implementation Details

### Feed Composition

**Page 1 (Special Structure):**
- 1 Live Match (priority: 100)
- 1 Upcoming Matches Carousel (priority: 90)
- Mixed content: news (priority: 70), videos (priority: 80), results (priority: 60), ads (priority: 50)

**Page 2+ (Repeating Pattern):**
- 5 News articles
- 2 Video highlights
- 1 Match result
- 1 Banner ad
- (Repeat pattern)

### Data Loading
- All JSON files loaded into memory at server startup
- Fast response times (<50ms typical)
- No database required

### CORS
- Enabled for all origins
- Supports all standard HTTP methods
- Ready for cross-origin requests from mobile apps

## 🔍 Response Formats

### Feed Response
```json
{
  "feed": [
    {
      "type": "live_match",
      "id": "live_match_12345",
      "timestamp": 1707567600,
      "priority": 100,
      "data": { /* match data */ }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 100,
    "totalItems": 500,
    "itemsPerPage": 20,
    "hasNext": true,
    "hasPrevious": false
  },
  "meta": {
    "generatedAt": "2026-02-10T13:00:00Z",
    "version": "1.0"
  }
}
```

### Matches Response
```json
{
  "matches": [ /* array of matches */ ],
  "pagination": { /* pagination metadata */ }
}
```

### News/Videos Response
```json
{
  "articles": [ /* array of articles */ ],
  "pagination": { /* pagination metadata */ },
  "filter": { "category": "cricket_news" }  // if filtered
}
```

## 🛠️ Development

### Adding New Data
1. Edit JSON files in `data/` directory
2. Restart server to reload data
3. Data is cached in memory for performance

### Modifying Feed Structure
1. Edit `data/feed-config.json` to change page 1 structure or page N pattern
2. Modify `utils/feed-builder.js` for custom feed logic

### Adding New Endpoints
1. Create route file in `routes/` directory
2. Import and mount in `server.js`
3. Use utility functions from `utils/` for consistency

## 📝 Notes

- **No Authentication** - This is a mock API for learning purposes
- **Static Data** - Data doesn't change between requests (except random ads)
- **In-Memory** - All data loaded at startup for fast responses
- **Production-Ready Structure** - Code organized for easy extension

## 🎓 Learning Goals

This backend is designed to help you learn:
- Multi-type feed implementation
- Vertical and horizontal pagination
- Nested carousels in feeds
- Realistic API response structures
- Production-like backend patterns

## 📄 License

This is a learning project - feel free to use and modify as needed!

---

**Made for learning Android multi-feed development** 🚀
