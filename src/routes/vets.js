/**
 * Veterinarians Directory and Availability Routes
 */
const express = require('express');
const router = express.Router();
const { veterinarians } = require('../data/vets');

/**
 * GET /api/vets
 * Returns all veterinarians with optional filtering by specialty or day
 */
router.get('/', (req, res) => {
  const { specialty, day } = req.query;
  let list = [...veterinarians];

  if (specialty) {
    list = list.filter(v => v.specialty.toLowerCase().includes(specialty.toLowerCase()));
  }

  if (day) {
    list = list.filter(v => v.availableDays.map(d => d.toLowerCase()).includes(day.toLowerCase()));
  }

  res.json({
    success: true,
    count: list.length,
    data: list
  });
});

/**
 * GET /api/vets/:id
 * Retrieve a single veterinarian profile
 */
router.get('/:id', (req, res) => {
  const vet = veterinarians.find(v => v.id.toLowerCase() === req.params.id.toLowerCase());

  if (!vet) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'VET_NOT_FOUND',
        message: `Veterinarian with ID '${req.params.id}' was not found.`
      }
    });
  }

  res.json({
    success: true,
    data: vet
  });
});

/**
 * GET /api/vets/:id/slots
 * Retrieve available time slots for a veterinarian on a specified date
 */
router.get('/:id/slots', (req, res) => {
  const vet = veterinarians.find(v => v.id.toLowerCase() === req.params.id.toLowerCase());

  if (!vet) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'VET_NOT_FOUND',
        message: `Veterinarian with ID '${req.params.id}' was not found.`
      }
    });
  }

  const { date } = req.query;
  let dayName = null;

  if (date) {
    const parsedDate = new Date(date);
    if (!isNaN(parsedDate.getTime())) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      dayName = days[parsedDate.getUTCDay()];
    }
  }

  const isAvailableOnDay = dayName ? vet.availableDays.includes(dayName) : true;

  res.json({
    success: true,
    vetId: vet.id,
    vetName: vet.name,
    requestedDate: date || null,
    dayOfWeek: dayName,
    isAvailable: isAvailableOnDay,
    timeSlots: isAvailableOnDay ? vet.timeSlots : []
  });
});

module.exports = router;
