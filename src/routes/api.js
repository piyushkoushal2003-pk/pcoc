/**
 * Main API Router
 */
const express = require('express');
const router = express.Router();

const animalsRoute = require('./animals');
const vetsRoute = require('./vets');
const bookingsRoute = require('./bookings');
const consultRoute = require('./consult');
const healthRoute = require('./health');
const { apiLimiter } = require('../middleware/rateLimiter');

// Apply general API rate limiter to all API routes
router.use(apiLimiter);

// API Information index
router.get('/', (req, res) => {
  res.json({
    name: 'PetCare Pro REST API',
    version: '1.0.0',
    documentation: {
      health: 'GET /api/health',
      animals: {
        list: 'GET /api/animals',
        search: 'GET /api/animals/search?q={query}',
        getById: 'GET /api/animals/:id'
      },
      vets: {
        list: 'GET /api/vets',
        getById: 'GET /api/vets/:id',
        slots: 'GET /api/vets/:id/slots?date={YYYY-MM-DD}'
      },
      bookings: {
        list: 'GET /api/bookings',
        create: 'POST /api/bookings',
        getByReference: 'GET /api/bookings/:reference',
        cancel: 'DELETE /api/bookings/:reference'
      },
      aiConsultation: {
        analyze: 'POST /api/consult/ai'
      }
    }
  });
});

// Mount modular sub-routes
router.use('/animals', animalsRoute);
router.use('/pets', animalsRoute); // Alias /pets to /animals
router.use('/vets', vetsRoute);
router.use('/bookings', bookingsRoute);
router.use('/consult', consultRoute);
router.use('/health', healthRoute);

module.exports = router;
