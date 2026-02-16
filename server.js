const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

// Import data loader
const { loadData } = require('./utils/data-loader');

// Import routes
const feedRoutes = require('./routes/feed');
const matchRoutes = require('./routes/matches');
const newsRoutes = require('./routes/news');
const videoRoutes = require('./routes/videos');
const adsRoutes = require('./routes/ads');

const app = express();
const PORT = process.env.PORT || 3000;

// Load data at startup
console.log('🔄 Loading data files...');
try {
  loadData();
} catch (error) {
  console.error('❌ Failed to load data files. Exiting...');
  process.exit(1);
}

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(express.json());

// Mount routes
app.use('/api/feed', feedRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/ads', adsRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'CricFeed Backend is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    endpoints: {
      health: '/',
      feed: '/api/feed/home',
      liveMatches: '/api/matches/live',
      upcomingMatches: '/api/matches/upcoming',
      matchResults: '/api/matches/results',
      matchDetails: '/api/matches/:matchId',
      news: '/api/news',
      videos: '/api/videos',
      ads: '/api/ads/banners'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      code: 'NOT_FOUND',
      path: req.path,
      method: req.method
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err.stack);
  res.status(500).json({
    error: {
      message: 'Internal server error',
      code: 'SERVER_ERROR'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 CricFeed Backend is running!');
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`📋 Health: http://localhost:${PORT}/`);
  console.log(`📰 Main Feed: http://localhost:${PORT}/api/feed/home`);
  console.log(`🏏 Live Matches: http://localhost:${PORT}/api/matches/live`);
  console.log(`📅 Upcoming: http://localhost:${PORT}/api/matches/upcoming`);
  console.log(`📊 Results: http://localhost:${PORT}/api/matches/results`);
  console.log(`📝 News: http://localhost:${PORT}/api/news`);
  console.log(`🎥 Videos: http://localhost:${PORT}/api/videos`);
  console.log(`📢 Ads: http://localhost:${PORT}/api/ads/banners\n`);
});
