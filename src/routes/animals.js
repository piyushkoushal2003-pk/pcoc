/**
 * Animal and Pet Health Database Routes
 */
const express = require('express');
const router = express.Router();
const { animalDatabase } = require('../data/animals');

/**
 * GET /api/animals
 * Returns all animals in the database with summary stats.
 * Query params: ?category=Canine
 */
router.get('/', (req, res) => {
  const { category } = req.query;
  let animals = Object.values(animalDatabase);

  if (category && category !== 'all') {
    animals = animals.filter(
      a => a.id.toLowerCase() === category.toLowerCase() ||
           a.category.toLowerCase().includes(category.toLowerCase())
    );
  }

  const summaries = animals.map(animal => ({
    id: animal.id,
    name: animal.name,
    emoji: animal.emoji,
    category: animal.category,
    description: animal.description,
    diseaseCount: animal.diseases.length,
    commonSymptoms: animal.commonSymptoms,
    diseases: animal.diseases
  }));

  res.json({
    success: true,
    total: summaries.length,
    data: summaries
  });
});

/**
 * GET /api/animals/search
 * Search animals and diseases by keyword query.
 * Query params: ?q=kennel
 */
router.get('/search', (req, res) => {
  const query = (req.query.q || '').trim().toLowerCase();

  if (!query) {
    return res.json({
      success: true,
      query: '',
      results: []
    });
  }

  const matches = [];

  for (const animal of Object.values(animalDatabase)) {
    let score = 0;
    const matchingDiseases = [];

    // Check animal name or category
    if (animal.name.toLowerCase().includes(query) || animal.id.toLowerCase() === query) {
      score += 10;
    }
    if (animal.category.toLowerCase().includes(query)) {
      score += 5;
    }

    // Check symptoms
    if (animal.commonSymptoms.some(s => s.toLowerCase().includes(query))) {
      score += 6;
    }

    // Check diseases
    for (const disease of animal.diseases) {
      if (
        disease.name.toLowerCase().includes(query) ||
        disease.symptoms.toLowerCase().includes(query) ||
        disease.treatment.toLowerCase().includes(query)
      ) {
        score += 8;
        matchingDiseases.push(disease);
      }
    }

    if (score > 0) {
      matches.push({
        animal: {
          id: animal.id,
          name: animal.name,
          emoji: animal.emoji,
          category: animal.category,
          description: animal.description,
          consultationTips: animal.consultationTips
        },
        relevanceScore: score,
        matchingDiseases: matchingDiseases.length > 0 ? matchingDiseases : animal.diseases
      });
    }
  }

  // Sort by highest relevance score
  matches.sort((a, b) => b.relevanceScore - a.relevanceScore);

  res.json({
    success: true,
    query,
    count: matches.length,
    results: matches
  });
});

/**
 * GET /api/animals/:id
 * Retrieve details for a specific animal species
 */
router.get('/:id', (req, res) => {
  const animalId = req.params.id.toLowerCase();
  const animal = animalDatabase[animalId];

  if (!animal) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'ANIMAL_NOT_FOUND',
        message: `Animal '${req.params.id}' is not in our database.`
      }
    });
  }

  res.json({
    success: true,
    data: animal
  });
});

module.exports = router;
