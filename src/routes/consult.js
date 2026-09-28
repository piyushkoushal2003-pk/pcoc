/**
 * AI Pet Health Consultation & Triage Engine
 */
const express = require('express');
const router = express.Router();
const { animalDatabase } = require('../data/animals');
const { aiConsultLimiter } = require('../middleware/rateLimiter');

// Emergency Red Flags that necessitate immediate hospital referral
const EMERGENCY_RED_FLAGS = [
  {
    regex: /(chocolate|grape|raisin|lily|lilies|tylenol|acetaminophen|ibuprofen|antifreeze|rat poison|rodenticide|onion|garlic|xylitol)/i,
    title: 'Toxic Ingestion Alert',
    action: 'Potential toxic substance ingested. Call the nearest 24/7 Emergency Veterinary Clinic or Pet Poison Control immediately. Do NOT induce vomiting unless explicitly instructed by a veterinarian.'
  },
  {
    regex: /(can'?t breathe|gasping|choking|blue gums?|pale white gums?|difficulty breathing|shallow breathing|open.?mouth breathing)/i,
    title: 'Severe Respiratory Distress',
    action: 'Critical airway or cardiovascular compromise. Keep pet calm, minimize handling, do not stress the animal, and transport immediately to emergency care.'
  },
  {
    regex: /(seizure|convulsion|collapsed|unconscious|unresponsive|paralyzed|can'?t move legs?)/i,
    title: 'Neurological / Collapse Emergency',
    action: 'Critical neurological or acute circulatory emergency. Keep surroundings quiet and dark, cushion the pet to prevent injury, and proceed to emergency hospital.'
  },
  {
    regex: /(bloody vomit|blood in (stool|poop|urine)|black tarry stool|straining to urinate|can'?t pee)/i,
    title: 'Acute Hemorrhage or Urinary Blockage',
    action: 'Urethral obstruction (especially in male cats) or severe gastrointestinal bleeding is life-threatening within hours. Urgent medical decompression required.'
  },
  {
    regex: /(bloat|distended belly|swollen abdomen|trying to vomit but nothing|retching without vomit)/i,
    title: 'Gastric Dilatation-Volvulus (GDV / Bloat) Alert',
    action: 'Suspected GDV (Bloat) in dogs is an absolute surgical emergency. Minutes matter. Rush to the closest veterinary emergency center now.'
  }
];

// Symptom triage dictionary
const SYMPTOM_DEFINITIONS = {
  cough: {
    label: 'Coughing / Hacking',
    urgency: 'Moderate',
    advice: 'Could stem from infectious tracheobronchitis (Kennel Cough), feline asthma, heartworm, or cardiac enlargement. Minimize neck pressure by using a harness rather than a collar.',
    specialist: 'Internal Medicine or Cardiology'
  },
  vomit: {
    label: 'Vomiting / Nausea',
    urgency: 'Moderate to High',
    advice: 'Withhold food for 4-6 hours while offering small sips of water. If vomiting is projectile, contains blood, or persists over 24 hours, veterinary diagnostics are urgently needed.',
    specialist: 'Small Animal Medicine'
  },
  diarrhea: {
    label: 'Diarrhea / Loose Stools',
    urgency: 'Moderate',
    advice: 'Maintain rigorous hydration to prevent electrolyte loss. Provide a bland boiled chicken and plain pumpkin or rice diet once vet confirms. Watch for blood or dark melena.',
    specialist: 'Internal Medicine'
  },
  lethargy: {
    label: 'Severe Lethargy / Weakness',
    urgency: 'Moderate to High',
    advice: 'Lethargy is an indicator of systemic distress (fever, infection, pain, anemia). Check gum color and body temperature.',
    specialist: 'Small Animal Medicine'
  },
  limp: {
    label: 'Limping / Mobility Loss',
    urgency: 'Moderate',
    advice: 'Restrict running and jumping immediately. Check paws for foreign objects, thorns, or broken nails. NEVER administer human pain relievers (ibuprofen/aspirin) as they cause fatal organ failure.',
    specialist: 'Orthopedics & Surgery'
  },
  scratch: {
    label: 'Excessive Itching / Skin Lesions',
    urgency: 'Mild to Moderate',
    advice: 'Check for flea dirt, localized hot spots, or ear yeast buildup. Prevent the pet from breaking skin by using an Elizabethan collar if needed.',
    specialist: 'Veterinary Dermatology'
  },
  ear: {
    label: 'Head Shaking / Ear Discharge',
    urgency: 'Mild to Moderate',
    advice: 'Clean external ear flap only with veterinary ear cleaner. Do not insert cotton swabs into the canal as this compacts debris and can rupture the eardrum.',
    specialist: 'Dermatology & General Care'
  },
  eye: {
    label: 'Eye Squinting / Discharge',
    urgency: 'High',
    advice: 'Corneal ulcers can deteriorate into eye perforation quickly. Prevent pet from rubbing. Never use leftover human eye drops with steroids without a fluorescein stain test.',
    specialist: 'Ophthalmology'
  },
  eating: {
    label: 'Anorexia / Refusal of Food',
    urgency: 'Moderate to High',
    advice: 'Cats not eating for 48 hours risk fatal hepatic lipidosis (fatty liver). Rabbits not eating for 12 hours risk fatal GI stasis. Immediate veterinary intervention recommended.',
    specialist: 'General Veterinary Care'
  }
};

/**
 * POST /api/consult/ai
 * AI consultation triage analysis
 */
router.post('/ai', aiConsultLimiter, (req, res) => {
  const { message, petType, petAge, petBreed } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_MESSAGE',
        message: 'A consultation inquiry message describing the pet condition is required.'
      }
    });
  }

  const cleanMessage = message.trim();
  const lowerMessage = cleanMessage.toLowerCase();

  // 1. Detect Animal Species
  let detectedSpecies = petType ? petType.toLowerCase() : null;
  if (!detectedSpecies || !animalDatabase[detectedSpecies]) {
    for (const [key, animal] of Object.entries(animalDatabase)) {
      if (
        lowerMessage.includes(key) ||
        animal.name.toLowerCase().includes(key) ||
        (key === 'dog' && (lowerMessage.includes('puppy') || lowerMessage.includes('canine'))) ||
        (key === 'cat' && (lowerMessage.includes('kitten') || lowerMessage.includes('feline'))) ||
        (key === 'bird' && (lowerMessage.includes('parrot') || lowerMessage.includes('parakeet'))) ||
        (key === 'rabbit' && lowerMessage.includes('bunny'))
      ) {
        detectedSpecies = key;
        break;
      }
    }
  }
  const animalProfile = animalDatabase[detectedSpecies] || animalDatabase.dog;

  // 2. Check for Emergency Red Flags
  const detectedEmergencies = [];
  for (const flag of EMERGENCY_RED_FLAGS) {
    if (flag.regex.test(cleanMessage)) {
      detectedEmergencies.push({
        title: flag.title,
        action: flag.action
      });
    }
  }

  const isEmergency = detectedEmergencies.length > 0;

  // 3. Detect matching symptoms
  const matchedSymptoms = [];
  for (const [key, info] of Object.entries(SYMPTOM_DEFINITIONS)) {
    if (lowerMessage.includes(key)) {
      matchedSymptoms.push({
        symptom: info.label,
        urgency: info.urgency,
        advice: info.advice,
        specialist: info.specialist
      });
    }
  }

  // 4. Match potential diseases from the database
  const potentialDiseases = [];
  for (const disease of animalProfile.diseases) {
    const diseaseSymptoms = disease.symptoms.toLowerCase();
    const diseaseName = disease.name.toLowerCase();

    let matchCount = 0;
    matchedSymptoms.forEach(s => {
      const kw = s.symptom.toLowerCase().split(' ')[0];
      if (diseaseSymptoms.includes(kw) || diseaseName.includes(kw)) {
        matchCount++;
      }
    });

    if (matchCount > 0 || lowerMessage.includes(diseaseName)) {
      potentialDiseases.push(disease);
    }
  }

  // If no specific disease matched, present top common conditions for that animal
  const suggestedConditions = potentialDiseases.length > 0 
    ? potentialDiseases.slice(0, 3) 
    : animalProfile.diseases.slice(0, 2);

  // 5. Determine Overall Triage Level
  let triageLevel = 'Routine Consultation';
  let badgeColor = 'blue';

  if (isEmergency) {
    triageLevel = 'CRITICAL EMERGENCY';
    badgeColor = 'red';
  } else if (matchedSymptoms.some(s => s.urgency.includes('High'))) {
    triageLevel = 'Urgent (Within 12-24 Hours)';
    badgeColor = 'orange';
  } else if (matchedSymptoms.length > 0) {
    triageLevel = 'Moderate (Schedule Exam)';
    badgeColor = 'yellow';
  }

  // 6. Build Human-Readable Clinical Advice Response
  const formattedResponse = {
    triageLevel,
    badgeColor,
    isEmergency,
    detectedSpecies: animalProfile.name,
    petEmoji: animalProfile.emoji,
    emergencyWarnings: detectedEmergencies,
    matchedSymptoms,
    suggestedConditions: suggestedConditions.map(d => ({
      name: d.name,
      symptoms: d.symptoms,
      treatment: d.treatment,
      severity: d.severity
    })),
    homeCareSteps: [
      `Keep ${animalProfile.name} in a warm, quiet, stress-free space with clean bedding.`,
      `Ensure fresh drinking water is accessible unless actively vomiting.`,
      `Never administer human medications (such as Paracetamol, Tylenol, or Ibuprofen) which are lethal to pets.`,
      `Log any changes in eating, urination, or respiration frequency to show your veterinarian.`
    ],
    recommendedSpecialty: matchedSymptoms[0]?.specialist || "Small Animal Veterinary Medicine",
    disclaimer: "PetCare Pro AI Triage is an informational screening tool and does NOT replace an in-person physical clinical examination, laboratory cytology, or imaging by a licensed veterinarian."
  };

  res.json({
    success: true,
    data: formattedResponse
  });
});

module.exports = router;
