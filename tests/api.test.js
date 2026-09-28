/**
 * Automated API Integration Tests
 * Runs with Node.js built-in test runner: npm test
 */

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

// Set NODE_ENV to test to avoid starting listening server port in test mode
process.env.NODE_ENV = 'test';
const app = require('../server');

describe('PetCare Pro API Test Suite', () => {
  let createdBookingRef = null;

  // 1. Healthcheck & Index
  test('GET /api/health returns 200 with healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'healthy');
    assert.ok(res.body.uptime);
    assert.ok(res.body.process);
  });

  test('GET /api returns API documentation index', async () => {
    const res = await request(app).get('/api');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'PetCare Pro REST API');
    assert.ok(res.body.documentation);
  });

  // 2. Animals Endpoints
  test('GET /api/animals returns full list of animals', async () => {
    const res = await request(app).get('/api/animals');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 5);
  });

  test('GET /api/animals/dog returns dog medical data', async () => {
    const res = await request(app).get('/api/animals/dog');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.id, 'dog');
    assert.ok(res.body.data.diseases.length > 0);
  });

  test('GET /api/animals/unknown-pet returns 404', async () => {
    const res = await request(app).get('/api/animals/non-existent-species');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'ANIMAL_NOT_FOUND');
  });

  test('GET /api/animals/search?q=cough returns relevant matches', async () => {
    const res = await request(app).get('/api/animals/search?q=cough');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.results.length > 0);
  });

  // 3. Veterinarians Endpoints
  test('GET /api/vets returns list of certified vets', async () => {
    const res = await request(app).get('/api/vets');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 3);
  });

  test('GET /api/vets/vet-pankaj returns single vet profile', async () => {
    const res = await request(app).get('/api/vets/vet-pankaj');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.id, 'vet-pankaj');
    assert.ok(res.body.data.name.includes('Pankaj'));
  });

  test('GET /api/vets/vet-pankaj/slots returns available schedule', async () => {
    const res = await request(app).get('/api/vets/vet-pankaj/slots?date=2026-10-05');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.timeSlots));
  });

  // 4. Appointment Bookings Endpoints
  test('POST /api/bookings creates a new confirmed appointment', async () => {
    const newBooking = {
      petName: 'Milo',
      petType: 'cat',
      petBreed: 'Domestic Shorthair',
      ownerName: 'Alex Mercer',
      ownerEmail: 'alex.m@example.com',
      ownerPhone: '+1-555-432-1098',
      vetId: 'vet-pankaj',
      date: '2026-10-15',
      timeSlot: '11:45 AM',
      reason: 'Frequent sneezing and clear nasal discharge'
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(newBooking);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.reference.startsWith('PCP-'));
    assert.equal(res.body.data.petName, 'Milo');
    assert.equal(res.body.data.status, 'Confirmed');

    createdBookingRef = res.body.data.reference;
  });

  test('POST /api/bookings returns 400 when missing required fields', async () => {
    const invalidBooking = {
      petName: '',
      ownerEmail: 'invalid-email'
    };

    const res = await request(app)
      .post('/api/bookings')
      .send(invalidBooking);

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.ok(res.body.error.details.length > 0);
  });

  test('GET /api/bookings/:reference retrieves created booking', async () => {
    assert.ok(createdBookingRef, 'A reference must exist from prior test');
    const res = await request(app).get(`/api/bookings/${createdBookingRef}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.reference, createdBookingRef);
  });

  test('DELETE /api/bookings/:reference cancels appointment', async () => {
    assert.ok(createdBookingRef);
    const res = await request(app).delete(`/api/bookings/${createdBookingRef}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'Cancelled');
  });

  // 5. AI Consultation Triage
  test('POST /api/consult/ai provides structured clinical assessment', async () => {
    const consultation = {
      message: 'My dog has a harsh dry cough that sounds like honking and low energy',
      petType: 'dog'
    };

    const res = await request(app)
      .post('/api/consult/ai')
      .send(consultation);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.triageLevel);
    assert.ok(res.body.data.suggestedConditions.length > 0);
    assert.ok(res.body.data.homeCareSteps.length > 0);
    assert.ok(res.body.data.disclaimer);
  });

  test('POST /api/consult/ai flags critical toxic emergency', async () => {
    const emergencyInquiry = {
      message: 'Help, my puppy just ate half a bar of dark chocolate!',
      petType: 'dog'
    };

    const res = await request(app)
      .post('/api/consult/ai')
      .send(emergencyInquiry);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.isEmergency, true);
    assert.equal(res.body.data.triageLevel, 'CRITICAL EMERGENCY');
    assert.ok(res.body.data.emergencyWarnings.length > 0);
  });

  // 6. Static frontend delivery
  test('GET / serves index.html', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.ok(res.text.includes('PetCare Pro'));
  });

  // 7. 404 Handler for invalid API routes
  test('GET /api/unknown-endpoint returns 404 JSON', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });
});
