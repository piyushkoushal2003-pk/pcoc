/**
 * PetCare Pro Server
 * Production-ready Express application
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const config = require('./src/config/config');
const apiRoutes = require('./src/routes/api');
const { notFoundHandler, errorHandler } = require('./src/middleware/errorHandler');

const app = express();

// Trust reverse proxy (needed for Render, Fly.io, Heroku, Docker behind Nginx/Caddy)
app.set('trust proxy', 1);

// Security Headers (Configured to permit Tailwind CDN & Google Fonts)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          "https://cdn.tailwindcss.com"
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com"
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com"
        ],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// CORS configuration
app.use(
  cors({
    origin: config.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Compression for optimal bandwidth and fast page loads
app.use(compression());

// Request logging (clean format in production, detailed in dev, muted in tests)
if (config.nodeEnv !== 'test') {
  app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// Request body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Dedicated page routes for clean URLs
app.get(['/ai-consultation', '/ai-consultation.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'ai-consultation.html'));
});

app.get(['/vet-booking', '/vet-booking.html', '/appointments', '/my-bookings'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'vet-booking.html'));
});

app.get(['/pet-database', '/pet-database.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'pet-database.html'));
});

app.get(['/animal-search', '/animal-search.html', '/find-pet'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'animal-search.html'));
});

// Serve static frontend assets from /public directory
app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: config.nodeEnv === 'production' ? '1d' : 0,
    etag: true
  })
);

// Mount API routes
app.use('/api', apiRoutes);

// Fallback to index.html for root or client navigation
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 handler for unmatched API routes
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

// Start HTTP server only if not being imported by tests
if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(config.port, () => {
    console.log(`===============================================`);
    console.log(`🐾 ${config.appName} Multi-Page Server Running!`);
    console.log(`🌍 Environment : ${config.nodeEnv}`);
    console.log(`🚀 Home URL    : http://localhost:${config.port}`);
    console.log(`🤖 AI Consult  : http://localhost:${config.port}/ai-consultation.html`);
    console.log(`👨‍⚕️ Book Vet    : http://localhost:${config.port}/vet-booking.html`);
    console.log(`📚 Database    : http://localhost:${config.port}/pet-database.html`);
    console.log(`🔍 Find Pet    : http://localhost:${config.port}/animal-search.html`);
    console.log(`🩺 Healthcheck : http://localhost:${config.port}/api/health`);
    console.log(`===============================================`);
  });

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(() => {
      console.log('HTTP server closed. Exiting process.');
      process.exit(0);
    });

    setTimeout(() => {
      console.error('Force closing open connections after timeout.');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = app;
