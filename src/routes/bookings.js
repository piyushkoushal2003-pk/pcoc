/**
 * Booking Management Routes
 */
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { veterinarians } = require('../data/vets');

// In-memory bookings store
const bookings = [];

// Seed initial demo booking
bookings.push({
  reference: 'PCP-2026-DEMO1',
  petName: 'Bella',
  petType: 'dog',
  petBreed: 'Golden Retriever',
  ownerName: 'Sarah Jenkins',
  ownerEmail: 'sarah.j@example.com',
  ownerPhone: '+1-555-019-2834',
  vetId: 'vet-pankaj',
  vetName: 'Dr. Pankaj Kumar, BVSc & AH',
  date: '2026-10-02',
  timeSlot: '10:30 AM',
  reason: 'Annual vaccination booster and gentle hip dysplasia check',
  consultationFee: '$45',
  status: 'Confirmed',
  createdAt: new Date().toISOString()
});

/**
 * POST /api/bookings
 * Book a new veterinarian appointment
 */
router.post('/', (req, res) => {
  const {
    petName,
    petType,
    petBreed,
    ownerName,
    ownerEmail,
    ownerPhone,
    vetId,
    date,
    timeSlot,
    reason
  } = req.body;

  // Validation
  const errors = [];
  if (!petName || typeof petName !== 'string' || !petName.trim()) {
    errors.push('Pet name is required.');
  }
  if (!petType || typeof petType !== 'string' || !petType.trim()) {
    errors.push('Pet type is required.');
  }
  if (!ownerName || typeof ownerName !== 'string' || !ownerName.trim()) {
    errors.push('Owner full name is required.');
  }
  if (!ownerEmail || !/^\S+@\S+\.\S+$/.test(ownerEmail)) {
    errors.push('A valid contact email address is required.');
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('A valid appointment date (YYYY-MM-DD) is required.');
  }
  if (!timeSlot || typeof timeSlot !== 'string' || !timeSlot.trim()) {
    errors.push('A preferred time slot is required.');
  }

  // Validate Vet
  let matchedVet = null;
  if (vetId) {
    matchedVet = veterinarians.find(v => v.id.toLowerCase() === vetId.toLowerCase());
    if (!matchedVet) {
      errors.push(`Veterinarian with ID '${vetId}' not found.`);
    }
  } else {
    // Default to first available vet if not specified
    matchedVet = veterinarians[0];
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid appointment details provided.',
        details: errors
      }
    });
  }

  // Generate clean reference code: PCP-YEAR-XXXX
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const year = new Date().getFullYear();
  const reference = `PCP-${year}-${randomSuffix}`;

  const newBooking = {
    reference,
    petName: petName.trim(),
    petType: petType.trim().toLowerCase(),
    petBreed: petBreed ? petBreed.trim() : 'Unknown',
    ownerName: ownerName.trim(),
    ownerEmail: ownerEmail.trim().toLowerCase(),
    ownerPhone: ownerPhone ? ownerPhone.trim() : 'Not provided',
    vetId: matchedVet.id,
    vetName: matchedVet.name,
    specialty: matchedVet.specialty,
    location: matchedVet.location,
    date,
    timeSlot: timeSlot.trim(),
    reason: reason ? reason.trim() : 'General consultation',
    consultationFee: matchedVet.consultationFee,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };

  bookings.unshift(newBooking);

  res.status(201).json({
    success: true,
    message: 'Veterinary appointment successfully scheduled!',
    data: newBooking
  });
});

/**
 * GET /api/bookings
 * Retrieve all bookings or filter by email/reference
 */
router.get('/', (req, res) => {
  const { email, reference, status } = req.query;
  let results = [...bookings];

  if (reference) {
    results = results.filter(b => b.reference.toLowerCase() === reference.toLowerCase());
  }

  if (email) {
    results = results.filter(b => b.ownerEmail.toLowerCase() === email.toLowerCase());
  }

  if (status) {
    results = results.filter(b => b.status.toLowerCase() === status.toLowerCase());
  }

  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

/**
 * GET /api/bookings/:reference
 * Retrieve single booking by reference code
 */
router.get('/:reference', (req, res) => {
  const booking = bookings.find(
    b => b.reference.toLowerCase() === req.params.reference.toLowerCase()
  );

  if (!booking) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'BOOKING_NOT_FOUND',
        message: `No appointment found with reference '${req.params.reference}'.`
      }
    });
  }

  res.json({
    success: true,
    data: booking
  });
});

/**
 * DELETE /api/bookings/:reference
 * Cancel an appointment
 */
router.delete('/:reference', (req, res) => {
  const index = bookings.findIndex(
    b => b.reference.toLowerCase() === req.params.reference.toLowerCase()
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'BOOKING_NOT_FOUND',
        message: `No appointment found with reference '${req.params.reference}'.`
      }
    });
  }

  const cancelledBooking = bookings[index];
  cancelledBooking.status = 'Cancelled';
  cancelledBooking.cancelledAt = new Date().toISOString();

  res.json({
    success: true,
    message: `Appointment ${cancelledBooking.reference} has been cancelled.`,
    data: cancelledBooking
  });
});

module.exports = router;
