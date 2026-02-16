# Multi-Feed Backend Server Specification

## Mission
Build a **production-realistic Express.js backend** that serves a cricket app multi-feed with:
- Mixed content types (live matches, news, videos, ads, etc.)
- **Vertical pagination** for the main feed
- **Horizontal pagination** for nested carousels (e.g., "Upcoming Matches" section)
- Realistic data with proper timestamps and IDs
- Error handling and edge cases
- CORS support for Android development

---

## Project Structure

```
cricbuzz-backend/
├── package.json
├── server.js                 # Main Express app
├── data/
│   ├── live-matches.json     # 5-10 live matches
│   ├── upcoming-matches.json # 50+ upcoming matches (for horizontal pagination)
│   ├── match-results.json    # 30+ completed matches
│   ├── news-articles.json    # 100+ news articles
│   ├── video-highlights.json # 50+ videos
│   ├── banner-ads.json       # 20+ banner ads
│   └── feed-config.json      # Feed composition rules
├── routes/
│   ├── feed.js               # Main feed endpoint
│   ├── matches.js            # Match-specific endpoints
│   ├── news.js               # News-specific endpoints
│   └── videos.js             # Video-specific endpoints
├── utils/
│   ├── pagination.js         # Pagination helpers
│   ├── feed-builder.js       # Feed composition logic
│   └── data-loader.js        # Load JSON files
└── README.md                 # Setup instructions
```

---

## Tech Stack

**Required:**
- **Node.js** (v18+)
- **Express.js** (^4.18.0)
- **cors** (^2.8.5) - For Android client access
- **morgan** (^1.10.0) - HTTP request logger (optional but useful)

**No database needed** - all data is hardcoded in JSON files.

---

## API Endpoints

### 1. Main Feed (Vertical Pagination)

**Endpoint:** `GET /api/feed/home`

**Query Parameters:**
- `page` (integer, default: 1) - Page number (1-indexed)
- `limit` (integer, default: 20, max: 50) - Items per page

**Response Structure:**
```json
{
  "feed": [
    {
      "type": "live_match",
      "id": "live_match_12345",
      "timestamp": 1709654400,
      "priority": 100,
      "data": { /* type-specific data */ }
    },
    {
      "type": "upcoming_matches_carousel",
      "id": "carousel_upcoming_001",
      "timestamp": 1709654300,
      "priority": 90,
      "data": {
        "title": "Upcoming Matches",
        "matches": [ /* 3-5 matches preview */ ],
        "totalCount": 48,
        "paginationEndpoint": "/api/matches/upcoming"
      }
    },
    {
      "type": "banner_ad",
      "id": "ad_001",
      "timestamp": 1709654200,
      "priority": 50,
      "data": { /* banner data */ }
    },
    {
      "type": "news_article",
      "id": "news_5001",
      "timestamp": 1709650800,
      "priority": 70,
      "data": { /* news data */ }
    }
    /* ... more items */
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 25,
    "totalItems": 500,
    "itemsPerPage": 20,
    "hasNext": true,
    "hasPrevious": false
  },
  "meta": {
    "generatedAt": "2024-03-05T12:30:00Z",
    "version": "1.0"
  }
}
```

**Feed Composition Rules:**
1. **Page 1 (Priority order):**
   - 1 Live Match (if any available) - priority 100
   - 1 Upcoming Matches Carousel - priority 90
   - 2-3 News Articles - priority 70
   - 1 Banner Ad - priority 50
   - 1 Video Highlight - priority 80
   - 1 Match Result - priority 60
   - Mix of more news/videos/ads

2. **Page 2+:**
   - Continue with news, videos, match results
   - Inject 1 banner ad every 7-10 items
   - No more live match cards (only on page 1)
   - No more carousels (only on page 1)

3. **Sorting:**
   - Items sorted by `priority` (descending) then `timestamp` (descending)

**Implementation Notes:**
- Live matches always appear first (page 1 only)
- Carousels appear once per feed (page 1 only)
- Timestamp should be recent (within last 24 hours for page 1, older for subsequent pages)
- IDs must be unique across all types (prefix with type)

---

### 2. Upcoming Matches Carousel (Horizontal Pagination)

**Endpoint:** `GET /api/matches/upcoming`

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 10, max: 20)

**Response Structure:**
```json
{
  "matches": [
    {
      "id": "match_12346",
      "matchId": 12346,
      "title": "Pakistan vs England - 1st ODI",
      "venue": "National Stadium, Karachi",
      "startTime": "2024-03-08T14:30:00Z",
      "team1": {
        "name": "Pakistan",
        "shortName": "PAK",
        "logo": "https://example.com/teams/pakistan.png"
      },
      "team2": {
        "name": "England",
        "shortName": "ENG",
        "logo": "https://example.com/teams/england.png"
      },
      "matchType": "ODI",
      "seriesName": "England tour of Pakistan 2024",
      "isNotificationSet": false
    }
    /* ... 9 more matches */
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 48,
    "itemsPerPage": 10,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

**Data Requirements:**
- At least 48+ upcoming matches in `upcoming-matches.json`
- Sorted by `startTime` (ascending - soonest first)
- Matches should span next 2-4 weeks

---

### 3. Match Results (Horizontal Pagination)

**Endpoint:** `GET /api/matches/results`

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 10, max: 20)

**Response Structure:**
```json
{
  "results": [
    {
      "id": "match_12344",
      "matchId": 12344,
      "title": "India vs Australia - 2nd Test",
      "venue": "Arun Jaitley Stadium, Delhi",
      "result": "India won by 6 wickets",
      "team1": {
        "name": "Australia",
        "shortName": "AUS",
        "logo": "https://example.com/teams/australia.png",
        "scores": ["263", "197"]
      },
      "team2": {
        "name": "India",
        "shortName": "IND",
        "logo": "https://example.com/teams/india.png",
        "scores": ["326", "138/4"]
      },
      "playerOfMatch": {
        "name": "Ravindra Jadeja",
        "image": "https://example.com/players/jadeja.png"
      },
      "matchType": "Test",
      "completedAt": "2024-03-04T17:45:00Z",
      "seriesName": "Border-Gavaskar Trophy 2024"
    }
    /* ... 9 more results */
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 30,
    "itemsPerPage": 10,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

**Data Requirements:**
- At least 30+ completed matches
- Sorted by `completedAt` (descending - most recent first)

---

### 4. News Articles Feed

**Endpoint:** `GET /api/news`

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 20, max: 50)
- `category` (string, optional) - Filter by category: "cricket_news", "injury_update", "transfer_news", "opinion"

**Response Structure:**
```json
{
  "articles": [
    {
      "id": "news_5001",
      "articleId": 5001,
      "headline": "Rohit Sharma breaks Tendulkar's record",
      "summary": "India captain scores his 50th ODI century in thrilling chase against New Zealand",
      "imageUrl": "https://example.com/news/rohit-record.jpg",
      "author": {
        "name": "Cricbuzz Staff",
        "avatar": "https://example.com/authors/cricbuzz.png"
      },
      "publishedAt": "2024-03-05T10:30:00Z",
      "category": "cricket_news",
      "tags": ["India", "Rohit Sharma", "ODI", "Records"],
      "readTimeMinutes": 3,
      "viewCount": 125000
    }
    /* ... more articles */
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 50,
    "totalItems": 1000,
    "itemsPerPage": 20,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

**Data Requirements:**
- At least 100+ news articles
- Diverse categories
- Sorted by `publishedAt` (descending)

---

### 5. Video Highlights Feed

**Endpoint:** `GET /api/videos`

**Query Parameters:**
- `page` (integer, default: 1)
- `limit` (integer, default: 20, max: 50)
- `type` (string, optional) - Filter by type: "highlights", "interviews", "analysis", "funny_moments"

**Response Structure:**
```json
{
  "videos": [
    {
      "id": "video_801",
      "videoId": 801,
      "title": "Kohli's masterclass - All boundaries",
      "description": "Watch Virat Kohli's stunning 89-run knock with all his boundaries",
      "thumbnail": "https://example.com/videos/kohli-thumb.jpg",
      "duration": "08:45",
      "durationSeconds": 525,
      "views": 2300000,
      "uploadedAt": "2024-03-05T08:00:00Z",
      "videoUrl": "https://example.com/videos/kohli-highlights.mp4",
      "type": "highlights",
      "matchContext": {
        "matchId": 12340,
        "title": "India vs Australia - 1st ODI"
      }
    }
    /* ... more videos */
  ],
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

**Data Requirements:**
- At least 50+ videos
- Sorted by `uploadedAt` (descending)
- Realistic view counts (use random between 50K - 5M)

---

### 6. Live Matches

**Endpoint:** `GET /api/matches/live`

**Query Parameters:** None (returns all live matches)

**Response Structure:**
```json
{
  "liveMatches": [
    {
      "id": "live_match_12345",
      "matchId": 12345,
      "title": "India vs Australia - 3rd Test",
      "venue": "Narendra Modi Stadium, Ahmedabad",
      "status": "LIVE",
      "matchType": "Test",
      "seriesName": "Border-Gavaskar Trophy 2024",
      "team1": {
        "name": "India",
        "shortName": "IND",
        "logo": "https://example.com/teams/india.png",
        "score": "326/5",
        "overs": "87.3",
        "runRate": "3.72"
      },
      "team2": {
        "name": "Australia",
        "shortName": "AUS",
        "logo": "https://example.com/teams/australia.png",
        "score": "197",
        "overs": "61.2",
        "runRate": "3.21"
      },
      "liveText": "India lead by 129 runs",
      "currentBatsmen": [
        { "name": "Virat Kohli", "runs": 45, "balls": 67, "fours": 6, "sixes": 1 },
        { "name": "Ravindra Jadeja", "runs": 23, "balls": 31, "fours": 3, "sixes": 0 }
      ],
      "currentBowler": {
        "name": "Pat Cummins",
        "overs": "15.3",
        "maidens": 3,
        "runs": 52,
        "wickets": 2
      },
      "lastWicket": "KL Rahul c Carey b Cummins 35 (54)",
      "recentBalls": ["1", ".", "4", "1", ".", "2"],
      "startedAt": "2024-03-05T04:00:00Z"
    }
    /* ... more live matches (typically 1-3) */
  ],
  "count": 1
}
```

**Data Requirements:**
- 1-3 live matches (simulating real-time)
- Rich data (batsmen, bowlers, recent balls)
- Status can be: "LIVE", "INNINGS_BREAK", "LUNCH", "TEA", "STUMPS"

---

### 7. Single Match Details

**Endpoint:** `GET /api/matches/:matchId`

**Response:** Full match details (combine live/upcoming/result data based on match state)

---

### 8. Banner Ads

**Endpoint:** `GET /api/ads/banners`

**Query Parameters:** None (returns random banners)

**Response Structure:**
```json
{
  "banners": [
    {
      "id": "ad_001",
      "title": "Play Dream11",
      "subtitle": "Win ₹1 Crore - Join Now!",
      "imageUrl": "https://example.com/ads/dream11-banner.jpg",
      "deepLink": "app://dream11/contest/123",
      "sponsor": "Dream11",
      "impressionTrackingUrl": "https://ads.example.com/impression/001",
      "clickTrackingUrl": "https://ads.example.com/click/001",
      "priority": 1
    }
    /* ... more ads */
  ],
  "count": 5
}
```

**Data Requirements:**
- At least 20 different banner ads
- Return 5 random ads per request (simulate ad rotation)

---

## Dummy Data Files

### 1. `data/live-matches.json`

```json
[
  {
    "matchId": 12345,
    "title": "India vs Australia - 3rd Test",
    "venue": "Narendra Modi Stadium, Ahmedabad",
    "status": "LIVE",
    "matchType": "Test",
    "seriesName": "Border-Gavaskar Trophy 2024",
    "team1": {
      "name": "India",
      "shortName": "IND",
      "logo": "https://example.com/teams/india.png",
      "score": "326/5",
      "overs": "87.3",
      "runRate": "3.72"
    },
    "team2": {
      "name": "Australia",
      "shortName": "AUS",
      "logo": "https://example.com/teams/australia.png",
      "score": "197",
      "overs": "61.2",
      "runRate": "3.21"
    },
    "liveText": "India lead by 129 runs",
    "currentBatsmen": [
      { "name": "Virat Kohli", "runs": 45, "balls": 67, "fours": 6, "sixes": 1 },
      { "name": "Ravindra Jadeja", "runs": 23, "balls": 31, "fours": 3, "sixes": 0 }
    ],
    "currentBowler": {
      "name": "Pat Cummins",
      "overs": "15.3",
      "maidens": 3,
      "runs": 52,
      "wickets": 2
    },
    "lastWicket": "KL Rahul c Carey b Cummins 35 (54)",
    "recentBalls": ["1", ".", "4", "1", ".", "2"],
    "startedAt": "2024-03-05T04:00:00Z"
  },
  {
    "matchId": 12350,
    "title": "England vs New Zealand - 2nd T20I",
    "venue": "Lord's, London",
    "status": "INNINGS_BREAK",
    "matchType": "T20I",
    "seriesName": "England vs New Zealand T20I Series 2024",
    "team1": {
      "name": "England",
      "shortName": "ENG",
      "logo": "https://example.com/teams/england.png",
      "score": "187/6",
      "overs": "20.0",
      "runRate": "9.35"
    },
    "team2": {
      "name": "New Zealand",
      "shortName": "NZ",
      "logo": "https://example.com/teams/newzealand.png",
      "score": "0/0",
      "overs": "0.0",
      "runRate": "0.00"
    },
    "liveText": "England scored 187/6. NZ need 188 to win",
    "startedAt": "2024-03-05T14:00:00Z"
  }
]
```

**Requirements:**
- Create 2-3 live matches with varying states
- Use realistic team names, venues, scores
- Include detailed player stats

---

### 2. `data/upcoming-matches.json`

Create **50+ matches** with this template:

```json
[
  {
    "matchId": 12346,
    "title": "Pakistan vs England - 1st ODI",
    "venue": "National Stadium, Karachi",
    "startTime": "2024-03-08T14:30:00Z",
    "team1": {
      "name": "Pakistan",
      "shortName": "PAK",
      "logo": "https://example.com/teams/pakistan.png"
    },
    "team2": {
      "name": "England",
      "shortName": "ENG",
      "logo": "https://example.com/teams/england.png"
    },
    "matchType": "ODI",
    "seriesName": "England tour of Pakistan 2024",
    "isNotificationSet": false
  }
  /* ... 49 more matches with dates spanning next 2-4 weeks */
]
```

**Requirements:**
- 50+ matches
- `startTime` should range from tomorrow to 4 weeks ahead
- Mix of Test, ODI, T20I matches
- Use real team names (India, Australia, England, Pakistan, South Africa, New Zealand, West Indies, Sri Lanka, Bangladesh, Afghanistan)

---

### 3. `data/match-results.json`

Create **30+ completed matches**:

```json
[
  {
    "matchId": 12344,
    "title": "India vs Australia - 2nd Test",
    "venue": "Arun Jaitley Stadium, Delhi",
    "result": "India won by 6 wickets",
    "team1": {
      "name": "Australia",
      "shortName": "AUS",
      "logo": "https://example.com/teams/australia.png",
      "scores": ["263", "197"]
    },
    "team2": {
      "name": "India",
      "shortName": "IND",
      "logo": "https://example.com/teams/india.png",
      "scores": ["326", "138/4"]
    },
    "playerOfMatch": {
      "name": "Ravindra Jadeja",
      "image": "https://example.com/players/jadeja.png"
    },
    "matchType": "Test",
    "completedAt": "2024-03-04T17:45:00Z",
    "seriesName": "Border-Gavaskar Trophy 2024"
  }
  /* ... 29 more results */
]
```

---

### 4. `data/news-articles.json`

Create **100+ articles** with diverse content:

```json
[
  {
    "articleId": 5001,
    "headline": "Rohit Sharma breaks Tendulkar's record",
    "summary": "India captain scores his 50th ODI century in thrilling chase against New Zealand",
    "imageUrl": "https://picsum.photos/seed/news5001/400/300",
    "author": {
      "name": "Cricbuzz Staff",
      "avatar": "https://i.pravatar.cc/150?u=cricbuzz"
    },
    "publishedAt": "2024-03-05T10:30:00Z",
    "category": "cricket_news",
    "tags": ["India", "Rohit Sharma", "ODI", "Records"],
    "readTimeMinutes": 3,
    "viewCount": 125000
  },
  {
    "articleId": 5002,
    "headline": "Bumrah ruled out of England series",
    "summary": "Star pacer suffers back injury during training, doubtful for IPL 2024",
    "imageUrl": "https://picsum.photos/seed/news5002/400/300",
    "author": {
      "name": "PTI",
      "avatar": "https://i.pravatar.cc/150?u=pti"
    },
    "publishedAt": "2024-03-05T07:30:00Z",
    "category": "injury_update",
    "tags": ["India", "Jasprit Bumrah", "Injury"],
    "readTimeMinutes": 2,
    "viewCount": 87000
  }
  /* ... 98 more articles */
]
```

**Requirements:**
- Use https://picsum.photos for random images: `https://picsum.photos/seed/{uniqueId}/400/300`
- Use https://i.pravatar.cc for author avatars: `https://i.pravatar.cc/150?u={authorName}`
- Categories: `cricket_news`, `injury_update`, `transfer_news`, `opinion`, `match_preview`, `match_review`
- Vary `publishedAt` from last 30 days
- Random view counts between 10,000 - 500,000

---

### 5. `data/video-highlights.json`

Create **50+ videos**:

```json
[
  {
    "videoId": 801,
    "title": "Kohli's masterclass - All boundaries",
    "description": "Watch Virat Kohli's stunning 89-run knock with all his boundaries",
    "thumbnail": "https://picsum.photos/seed/video801/640/360",
    "duration": "08:45",
    "durationSeconds": 525,
    "views": 2300000,
    "uploadedAt": "2024-03-05T08:00:00Z",
    "videoUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "type": "highlights",
    "matchContext": {
      "matchId": 12340,
      "title": "India vs Australia - 1st ODI"
    }
  }
  /* ... 49 more videos */
]
```

**Requirements:**
- Types: `highlights`, `interviews`, `analysis`, `funny_moments`, `press_conference`
- Durations: 2-15 minutes
- Views: 50,000 - 5,000,000
- Use picsum for thumbnails: `https://picsum.photos/seed/video{id}/640/360`

---

### 6. `data/banner-ads.json`

Create **20+ ads**:

```json
[
  {
    "adId": "ad_001",
    "title": "Play Dream11",
    "subtitle": "Win ₹1 Crore - Join Now!",
    "imageUrl": "https://picsum.photos/seed/ad001/800/200",
    "deepLink": "app://dream11/contest/123",
    "sponsor": "Dream11",
    "impressionTrackingUrl": "https://ads.example.com/impression/001",
    "clickTrackingUrl": "https://ads.example.com/click/001",
    "priority": 1
  },
  {
    "adId": "ad_002",
    "title": "CRED - Pay & Win",
    "subtitle": "Pay with CRED, win rewards",
    "imageUrl": "https://picsum.photos/seed/ad002/800/200",
    "deepLink": "app://cred/offers",
    "sponsor": "CRED",
    "impressionTrackingUrl": "https://ads.example.com/impression/002",
    "clickTrackingUrl": "https://ads.example.com/click/002",
    "priority": 2
  }
  /* ... 18 more ads */
]
```

**Requirements:**
- Sponsors: Dream11, CRED, MPL, PayTM, PhonePe, Swiggy, Zomato, Flipkart, Amazon, etc.
- Use picsum for images: `https://picsum.photos/seed/ad{id}/800/200`

---

### 7. `data/feed-config.json`

Defines how to build the feed:

```json
{
  "page1": [
    { "type": "live_match", "count": 1, "priority": 100 },
    { "type": "upcoming_matches_carousel", "count": 1, "priority": 90 },
    { "type": "news_article", "count": 3, "priority": 70 },
    { "type": "banner_ad", "count": 1, "priority": 50 },
    { "type": "video_highlight", "count": 2, "priority": 80 },
    { "type": "match_result", "count": 2, "priority": 60 },
    { "type": "news_article", "count": 5, "priority": 70 },
    { "type": "banner_ad", "count": 1, "priority": 50 },
    { "type": "video_highlight", "count": 2, "priority": 80 }
  ],
  "pageN": {
    "pattern": [
      { "type": "news_article", "count": 5 },
      { "type": "video_highlight", "count": 2 },
      { "type": "match_result", "count": 1 },
      { "type": "banner_ad", "count": 1 }
    ]
  }
}
```

---

## Implementation Requirements

### Core Functionality

**1. Feed Builder Logic (`utils/feed-builder.js`)**

```javascript
// Pseudo-code for feed building
function buildFeed(page, limit) {
  let feedItems = [];

  if (page === 1) {
    // Page 1: Special structure
    // Add 1 live match (if available)
    const liveMatch = getRandomLiveMatch();
    if (liveMatch) {
      feedItems.push({
        type: 'live_match',
        id: `live_match_${liveMatch.matchId}`,
        timestamp: Date.now() / 1000,
        priority: 100,
        data: liveMatch
      });
    }

    // Add upcoming matches carousel
    const upcomingPreview = getUpcomingMatches(1, 5); // First 5 for preview
    feedItems.push({
      type: 'upcoming_matches_carousel',
      id: 'carousel_upcoming_001',
      timestamp: Date.now() / 1000 - 100,
      priority: 90,
      data: {
        title: 'Upcoming Matches',
        matches: upcomingPreview.matches,
        totalCount: upcomingPreview.pagination.totalItems,
        paginationEndpoint: '/api/matches/upcoming'
      }
    });

    // Add news, videos, ads, results in mixed order
    feedItems.push(...getNewsArticles(3));
    feedItems.push(...getBannerAds(1));
    feedItems.push(...getVideoHighlights(2));
    feedItems.push(...getMatchResults(2));
    // ... continue until limit reached

  } else {
    // Page 2+: Repeating pattern
    // Pattern: 5 news, 2 videos, 1 result, 1 ad (repeat)
    const offset = (page - 1) * limit;
    feedItems = buildRepeatingPattern(offset, limit);
  }

  // Sort by priority DESC, then timestamp DESC
  feedItems.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return b.timestamp - a.timestamp;
  });

  return feedItems.slice(0, limit);
}
```

**2. Pagination Helper (`utils/pagination.js`)**

```javascript
function paginate(array, page, limit) {
  const offset = (page - 1) * limit;
  const paginatedItems = array.slice(offset, offset + limit);

  return {
    data: paginatedItems,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(array.length / limit),
      totalItems: array.length,
      itemsPerPage: limit,
      hasNext: offset + limit < array.length,
      hasPrevious: page > 1
    }
  };
}
```

**3. CORS Configuration**

```javascript
const cors = require('cors');

// Allow all origins for development
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**4. Request Logging**

```javascript
const morgan = require('morgan');

app.use(morgan('dev')); // Logs: GET /api/feed/home?page=1 200 45ms
```

**5. Error Handling**

```javascript
// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: {
      message: 'Internal server error',
      code: 'SERVER_ERROR'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      code: 'NOT_FOUND'
    }
  });
});
```

---

## Realistic Features

### 1. Timestamp Generation

Generate realistic timestamps:
- **Live matches**: Current time or within last 6 hours
- **News (page 1)**: Last 24 hours
- **News (page 2+)**: Last 7-30 days
- **Videos**: Last 7 days
- **Match results**: Last 14 days
- **Upcoming matches**: Tomorrow to +30 days

```javascript
function generateTimestamp(type, index) {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  switch(type) {
    case 'news':
      return now - (Math.random() * 7 * day); // Last 7 days
    case 'video':
      return now - (Math.random() * 7 * day);
    case 'match_result':
      return now - (Math.random() * 14 * day);
    default:
      return now;
  }
}
```

### 2. Random Selection

Don't return same items every time:
- Banner ads: Rotate randomly
- News/videos: Shuffle order on each request (but paginate consistently within same session)

### 3. Upcoming Matches Carousel Preview

In the main feed, show **5 upcoming matches** as preview:

```json
{
  "type": "upcoming_matches_carousel",
  "id": "carousel_upcoming_001",
  "data": {
    "title": "Upcoming Matches",
    "matches": [ /* 5 matches */ ],
    "totalCount": 48,
    "paginationEndpoint": "/api/matches/upcoming",
    "viewAllText": "View All 48 Matches"
  }
}
```

When user clicks "View All" or scrolls horizontally, they fetch from `/api/matches/upcoming?page=1`.

---

## Server Setup

### `package.json`

```json
{
  "name": "cricbuzz-backend",
  "version": "1.0.0",
  "description": "Mock API for multi-feed cricket app",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### `server.js` Structure

```javascript
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const feedRoutes = require('./routes/feed');
const matchRoutes = require('./routes/matches');
const newsRoutes = require('./routes/news');
const videoRoutes = require('./routes/videos');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/feed', feedRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/videos', videoRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      code: 'NOT_FOUND',
      path: req.path
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: {
      message: 'Internal server error',
      code: 'SERVER_ERROR'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Cricbuzz Mock API running on http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`📰 Main feed: http://localhost:${PORT}/api/feed/home`);
});
```

---

## Testing Examples

### Manual Testing (Browser/Postman)

**1. Test main feed:**
```
GET http://localhost:3000/api/feed/home?page=1&limit=20
```

**Expected:** 20 mixed items, includes live match and carousel on page 1

**2. Test pagination:**
```
GET http://localhost:3000/api/feed/home?page=2&limit=20
```

**Expected:** Next 20 items, no live match or carousel

**3. Test upcoming matches carousel:**
```
GET http://localhost:3000/api/matches/upcoming?page=1&limit=10
```

**Expected:** 10 upcoming matches sorted by start time

**4. Test horizontal pagination:**
```
GET http://localhost:3000/api/matches/upcoming?page=2&limit=10
```

**Expected:** Next 10 upcoming matches

**5. Test news filter:**
```
GET http://localhost:3000/api/news?category=injury_update&page=1&limit=10
```

**Expected:** Only injury update articles

**6. Test edge cases:**
```
GET http://localhost:3000/api/feed/home?page=999&limit=20
```

**Expected:** Empty array with `hasNext: false`

---

## Android Client Usage Example

```kotlin
// Retrofit API interface
interface CricbuzzApiService {
    @GET("feed/home")
    suspend fun getHomeFeed(
        @Query("page") page: Int,
        @Query("limit") limit: Int = 20
    ): FeedResponseDto

    @GET("matches/upcoming")
    suspend fun getUpcomingMatches(
        @Query("page") page: Int,
        @Query("limit") limit: Int = 10
    ): UpcomingMatchesResponseDto
}

// Network module with local server
@Provides
@Singleton
fun provideRetrofit(): Retrofit {
    return Retrofit.Builder()
        .baseUrl("http://10.0.2.2:3000/api/")  // Android emulator -> localhost
        // Or use your machine's IP: "http://192.168.1.X:3000/api/"
        .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
        .build()
}
```

**Note:** For Android emulator:
- Use `http://10.0.2.2:3000` (emulator's alias for host machine's localhost)
- For physical device: Use your machine's local IP (e.g., `http://192.168.1.105:3000`)

---

## README.md for Backend

```markdown
# Cricbuzz Mock Backend API

Production-realistic Express.js backend for practicing multi-feed Android development.

## Features
- Multi-type feed with pagination
- Horizontal carousels with separate pagination
- Realistic dummy data (100+ news, 50+ videos, 50+ matches)
- CORS enabled for mobile development
- Request logging

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start server:
```bash
npm start
# Or with auto-reload:
npm run dev
```

3. Server runs on: `http://localhost:3000`

## API Endpoints

### Main Feed
- `GET /api/feed/home?page=1&limit=20` - Mixed feed with vertical pagination

### Matches
- `GET /api/matches/live` - Current live matches
- `GET /api/matches/upcoming?page=1&limit=10` - Upcoming matches (horizontal pagination)
- `GET /api/matches/results?page=1&limit=10` - Match results (horizontal pagination)

### News
- `GET /api/news?page=1&limit=20` - News articles
- `GET /api/news?category=injury_update&page=1` - Filtered news

### Videos
- `GET /api/videos?page=1&limit=20` - Video highlights

### Health Check
- `GET /health` - Server status

## Android Client Setup

In your Android emulator, use:
```kotlin
baseUrl = "http://10.0.2.2:3000/api/"
```

For physical device, use your machine's IP:
```kotlin
baseUrl = "http://192.168.1.X:3000/api/"  // Replace X with your IP
```

Find your IP:
- Mac/Linux: `ifconfig | grep inet`
- Windows: `ipconfig`

## Data Files

All data is stored in `data/` folder:
- `live-matches.json` - Live match data
- `upcoming-matches.json` - 50+ upcoming matches
- `match-results.json` - 30+ completed matches
- `news-articles.json` - 100+ news articles
- `video-highlights.json` - 50+ videos
- `banner-ads.json` - 20+ banner ads

## Testing

```bash
# Test main feed
curl http://localhost:3000/api/feed/home?page=1&limit=20

# Test upcoming matches
curl http://localhost:3000/api/matches/upcoming?page=1&limit=10

# Test health
curl http://localhost:3000/health
```
```

---

## Summary for Agent

When building this backend, ensure:

1. **Data Volume:**
   - 100+ news articles
   - 50+ upcoming matches
   - 50+ videos
   - 30+ match results
   - 20+ banner ads
   - 2-3 live matches

2. **Pagination:**
   - Main feed: vertical pagination (page 1 is special, page 2+ follows pattern)
   - Carousels: horizontal pagination (upcoming matches, results, news, videos)
   - Consistent pagination across requests

3. **Realism:**
   - Use picsum.photos for images
   - Use pravatar.cc for avatars
   - Generate realistic timestamps
   - Vary view counts, read times
   - Sort data appropriately (upcoming by startTime ASC, news by publishedAt DESC)

4. **Feed Composition:**
   - Page 1: Live match + carousel + mixed content
   - Page 2+: Repeating pattern (news, videos, results, ads)
   - Inject ads every 7-10 items
   - Carousels only on page 1

5. **Error Handling:**
   - Validate page/limit parameters
   - Return empty arrays for out-of-bounds pages
   - Proper 404/500 responses
   - CORS headers for cross-origin requests

6. **Performance:**
   - Load JSON files once at startup (cache in memory)
   - Fast responses (<50ms for typical requests)
   - Log all requests with morgan

This backend will let the Android developer practice:
- Multi-type feed implementation
- Vertical + horizontal pagination
- Nested carousels
- Real-world data structures
- Production-like API patterns

---

**Good luck building! 🚀**
