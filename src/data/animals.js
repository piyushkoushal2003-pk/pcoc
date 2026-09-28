/**
 * Comprehensive Animal and Pet Health Database
 * Contains detailed veterinary reference data for symptoms, diseases, and care guidance.
 */

const animalDatabase = {
  dog: {
    id: "dog",
    name: "Dog",
    emoji: "🐕",
    category: "Canine",
    description: "Loyal, active companions requiring regular exercise, routine preventative care, balanced nutrition, and dental maintenance.",
    commonSymptoms: ["coughing", "vomiting", "lethargy", "diarrhea", "limping", "scratching", "loss of appetite"],
    diseases: [
      {
        id: "kennel-cough",
        name: "Kennel Cough (Infectious Tracheobronchitis)",
        symptoms: "Dry, hacking cough resembling a goose honk, gagging, watery nasal discharge, mild lethargy.",
        treatment: "Rest in a humidified environment, avoidance of collar pressure, cough suppressants, and antibiotics if secondary bacterial infection is present.",
        severity: "Mild to Moderate",
        urgency: "Routine (within 24-48 hours if worsening)"
      },
      {
        id: "hip-dysplasia",
        name: "Canine Hip Dysplasia",
        symptoms: "Stiffness upon rising, reluctance to climb stairs or jump, 'bunny-hopping' gait, decreased muscle mass in hindquarters.",
        treatment: "Weight optimization, joint supplements (glucosamine/chondroitin), NSAIDs prescribed by vet, physical therapy, and surgical intervention for severe degenerative joint cases.",
        severity: "Moderate to Severe",
        urgency: "Consultation recommended"
      },
      {
        id: "parvovirus",
        name: "Canine Parvovirus",
        symptoms: "Severe foul-smelling bloody diarrhea, persistent vomiting, severe depression, fever, rapid dehydration, septic shock.",
        treatment: "CRITICAL EMERGENCY: Immediate hospitalization, intravenous crystalloid fluids, broad-spectrum anti-microbials, antiemetics, and intensive nursing care.",
        severity: "Critical / Emergency",
        urgency: "IMMEDIATE EMERGENCY VET VISIT"
      },
      {
        id: "ear-infection",
        name: "Otitis Externa (Ear Infection)",
        symptoms: "Head shaking, ear scratching, dark waxy discharge, foul odor, redness inside ear canal.",
        treatment: "Veterinary cytology exam, deep gentle ear flush, topical antifungal/antibacterial drops, and treating underlying allergies.",
        severity: "Mild to Moderate",
        urgency: "Within 24 to 72 hours"
      }
    ],
    consultationTips: [
      "Track daily food consumption and water intake closely.",
      "Check gum color: healthy canine gums should be bubblegum pink and refill with color within 2 seconds when pressed.",
      "Ensure up-to-date vaccinations for Rabies, DHPP, and Bordetella.",
      "Regular flea, tick, and heartworm preventative treatment is essential year-round."
    ]
  },
  cat: {
    id: "cat",
    name: "Cat",
    emoji: "🐱",
    category: "Feline",
    description: "Independent yet sensitive pets with subtle illness cues. They require dedicated scratching outlets, high-protein diets, and strict litter hygiene.",
    commonSymptoms: ["sneezing", "vomiting hairballs", "straining in litter box", "hiding", "excessive grooming", "weight loss"],
    diseases: [
      {
        id: "feline-uri",
        name: "Feline Upper Respiratory Infection (URI)",
        symptoms: "Frequent sneezing, clear or purulent nasal discharge, conjunctivitis (squinting eyes), fever, decreased appetite due to lost sense of smell.",
        treatment: "Warm humid air / steam therapy, wiping eyes and nose with damp warm cloth, lysine supplements, oral antibiotics if bacterial discharge develops.",
        severity: "Mild to Moderate",
        urgency: "Routine consultation"
      },
      {
        id: "urinary-blockage",
        name: "Feline Urethral Obstruction (FLUTD / Blocked Cat)",
        symptoms: "Frequent unproductive trips to litter box, painful crying/howling while squatting, licking genital area, blood in urine, vomiting.",
        treatment: "LIFE-THREATENING EMERGENCY (especially in male cats): Immediate catheterization to relieve obstruction, IV fluid electrolyte rebalancing, pain relief, and dietary transition.",
        severity: "Critical / Emergency",
        urgency: "IMMEDIATE EMERGENCY VET VISIT"
      },
      {
        id: "feline-dental",
        name: "Feline Periodontal Disease & Tooth Resorption",
        symptoms: "Severe bad breath (halitosis), dropping food while chewing, drooling, head tilting while eating, red inflamed gums.",
        treatment: "Ultrasonic dental scaling under general anesthesia, dental radiography, surgical extraction of resorbed teeth, and antiseptic oral rinses.",
        severity: "Moderate",
        urgency: "Schedule routine veterinary exam"
      }
    ],
    consultationTips: [
      "Cats instinctively hide pain; subtle behavioral changes like hiding or avoiding grooming are red flags.",
      "Any sudden inability to urinate in a male cat is a life-threatening medical emergency.",
      "Provide clean fresh water away from food bowls; consider pet water fountains to promote kidney health.",
      "Keep annual health checkups, including senior blood panels after age 7."
    ]
  },
  bird: {
    id: "bird",
    name: "Bird (Parrot / Parakeet / Cockatiel)",
    emoji: "🦜",
    category: "Avian",
    description: "Intelligent, highly social creatures requiring specialized avian diets (pellets + fresh veggies), mental foraging stimulation, and draft-free warm environments.",
    commonSymptoms: ["sitting at bottom of cage", "fluffed feathers", "tail bobbing", "wheezing", "loss of voice", "feather plucking"],
    diseases: [
      {
        id: "psittacosis",
        name: "Avian Chlamydiosis (Psittacosis)",
        symptoms: "Lime-green watery droppings, conjunctivitis, swollen eyes, lethargy, labored breathing, ruffled plumage.",
        treatment: "Isolation, veterinary-prescribed course of Doxycycline (often for 30-45 days), heat support, and thorough disinfection (zoonotic disease).",
        severity: "Moderate to Severe",
        urgency: "Prompt avian vet attention"
      },
      {
        id: "feather-plucking",
        name: "Psychogenic Feather Destructive Behavior",
        symptoms: "Chewing or pulling breast/wing feathers, bare patches with intact head feathers, skin abrasions.",
        treatment: "Avian health screening to rule out parasites or organ dysfunction, environmental enrichment, larger foraging toys, optimal humidity and full-spectrum UV light.",
        severity: "Moderate (Chronic)",
        urgency: "Non-emergency behavioral consult"
      },
      {
        id: "egg-binding",
        name: "Avian Dystocia (Egg Binding)",
        symptoms: "Straining at bottom of cage, wide-legged stance, rapid tail pumping, swollen cloaca, extreme distress.",
        treatment: "CRITICAL: Urgent avian vet intervention, warm moist incubator, calcium gluconate injection, lubricating cloacal delivery, or micro-surgical extraction.",
        severity: "Critical / Emergency",
        urgency: "IMMEDIATE EMERGENCY AVIAN VET"
      }
    ],
    consultationTips: [
      "Birds mask illness until near collapse; a bird fluffed up at the bottom of a cage needs immediate veterinary attention.",
      "Never expose birds to non-stick (PTFE/Teflon) cookware fumes, aerosol sprays, incense, or scented candles.",
      "All-seed diets cause fatal fatty liver disease and vitamin A deficiency; transition to balanced formulated pellets."
    ]
  },
  rabbit: {
    id: "rabbit",
    name: "Rabbit",
    emoji: "🐰",
    category: "Lagomorph",
    description: "Delicate prey herbivores requiring continuous access to high-fiber hay (80% of diet), fresh water, secure handling, and gentle exercise.",
    commonSymptoms: ["not eating hay", "no droppings for 6+ hours", "teeth grinding in pain", "hunched posture", "drooling"],
    diseases: [
      {
        id: "gi-stasis",
        name: "Gastrointestinal Stasis (GI Stasis)",
        symptoms: "Sudden cessation of eating, small pinhead or completely absent droppings, loud gut sounds followed by silence, severe lethargy.",
        treatment: "MEDICAL EMERGENCY: Subcutaneous or IV fluids, motility agents (cisapride/metoclopramide), pain control (meloxicam), assisted syringe feeding (Critical Care).",
        severity: "Critical / Emergency",
        urgency: "IMMEDIATE VETERINARY ATTENTION"
      },
      {
        id: "dental-malocclusion",
        name: "Molar & Incisor Malocclusion (Overgrown Teeth)",
        symptoms: "Drooling ('wet chin'), eye discharge from blocked nasolacrimal tear duct, dropping pellet pieces, weight loss.",
        treatment: "Sedated dental burring and molar spur filing by an exotic animal vet; never trim with nail clippers as this fractures teeth roots.",
        severity: "Moderate",
        urgency: "Schedule exotic vet appointment"
      }
    ],
    consultationTips: [
      "Unlimited Timothy, Orchard, or Meadow hay is non-negotiable for dental grinding and gut peristalsis.",
      "Rabbits should produce 200-300 round, golden-brown fibrous fecal pellets daily.",
      "Never give rabbits corn, seeds, sugary yogurt drops, or iceberg lettuce."
    ]
  },
  fish: {
    id: "fish",
    name: "Aquarium Fish (Freshwater & Marine)",
    emoji: "🐠",
    category: "Aquatic",
    description: "Delicate aquatic animals whose vitality depends strictly on nitrogen cycle parameters (ammonia 0, nitrite 0, nitrate <20ppm) and pH stability.",
    commonSymptoms: ["gasping at surface", "clamped fins", "white spots", "frayed fins", "pineconing scales", "flashing against rocks"],
    diseases: [
      {
        id: "ich",
        name: "Ichthyophthiriasis (Ich / White Spot Disease)",
        symptoms: "Tiny salt-grain like white cysts over fins and scales, rubbing/flashing against decorations, increased respiration.",
        treatment: "Gradually raise water temperature to 82-86°F over 48 hours to accelerate parasite lifecycle; treat with aquarium salt or malachite green/formalin medications.",
        severity: "Moderate",
        urgency: "Treat entire tank immediately"
      },
      {
        id: "fin-rot",
        name: "Bacterial & Fungal Fin Rot",
        symptoms: "Ragged, milky, disintegrating fin edges, red streaks near base of tail, lethargic swimming.",
        treatment: "Immediate 30-50% water change with conditioned water, vacuum gravel substrate, test ammonia/nitrite levels, and dose antibacterial aquarium remedies if persistent.",
        severity: "Mild to Moderate",
        urgency: "Address water quality today"
      },
      {
        id: "dropsy",
        name: "Dropsy (Kidney Failure / Internal Infection)",
        symptoms: "Severe abdominal bloating with scales sticking out like a pinecone, protruding eyes, inability to maintain buoyancy.",
        treatment: "Quarantine in hospital tank, Epsom salt baths to draw out fluid buildup, veterinary grade broad-spectrum antibiotics (kanamycin). Often guarded prognosis.",
        severity: "Severe",
        urgency: "Prompt quarantine & treatment"
      }
    ],
    consultationTips: [
      "90% of fish diseases stem from poor water quality; always test ammonia, nitrite, nitrate, and pH first.",
      "Always dechlorinate tap water before introducing it to the tank.",
      "Do not replace all filter media at once, as this destroys beneficial nitrifying bacteria colonies."
    ]
  },
  hamster: {
    id: "hamster",
    name: "Hamster & Small Rodents",
    emoji: "🐹",
    category: "Small Rodent",
    description: "Nocturnal pocket pets requiring deep bedding for burrowing (8+ inches), an appropriate solid-surface wheel, and clean seed-and-protein nutrition.",
    commonSymptoms: ["wet soiled tail area", "wheezing or clicking breath", "swollen cheek pouch", "lethargy", "loss of hair"],
    diseases: [
      {
        id: "wet-tail",
        name: "Proliferative Ileitis (Wet Tail)",
        symptoms: "Watery foul-smelling diarrhea soaking the perineum and tail, hunched posture, dehydration, complete lack of grooming.",
        treatment: "CRITICAL: Urgent vet intervention within 24-48 hours. Warmth, electrolyte fluid replacement, specialized antibiotics, and probiotic gut support.",
        severity: "Critical / Emergency",
        urgency: "IMMEDIATE EXOTIC VET ATTENTION"
      },
      {
        id: "cheek-pouch-impaction",
        name: "Cheek Pouch Impaction or Infection",
        symptoms: "Firm swelling on one or both cheeks that doesn't empty, foul smell from mouth, eye bulging on affected side.",
        treatment: "Gentle veterinary flushing and cleaning of the pouch under light sedation, antibiotic ointment, and eliminating sticky foods.",
        severity: "Moderate",
        urgency: "Schedule exotic vet visit"
      }
    ],
    consultationTips: [
      "Avoid pine or cedar wood shavings; aromatic phenols damage small rodent respiratory systems. Use aspen or unscented paper bedding.",
      "Never bathe hamsters in water as this causes hypothermia; provide a dish of sterilized reptile sand for natural sand baths.",
      "Solitary species like Syrian hamsters must live alone to avoid fatal territorial fights."
    ]
  },
  turtle: {
    id: "turtle",
    name: "Turtle & Tortoise",
    emoji: "🐢",
    category: "Reptile",
    description: "Ectothermic reptiles requiring specialized thermal gradients (basking spot 85-95°F), full spectrum 10.0 UVB lighting, and calcium supplementation.",
    commonSymptoms: ["soft or bleeding shell", "swollen eyes", "open-mouth breathing", "swimming tilted to one side", "refusing food"],
    diseases: [
      {
        id: "shell-rot",
        name: "Ulcerative Shell Disease (Shell Rot)",
        symptoms: "Pitted, soft, flaking areas on carapace or plastron, reddish bleeding spots, foul smell from shell fissures.",
        treatment: "Dry docking under warm basking light for controlled periods, cleaning lesions with dilute chlorhexidine or Betadine, topical silver sulfadiazine cream, and antibiotics if systemic.",
        severity: "Moderate to Severe",
        urgency: "Reptile vet exam within 48 hours"
      },
      {
        id: "respiratory-infection-reptile",
        name: "Reptile Pneumonia / Respiratory Infection",
        symptoms: "Bubbles or mucus around nostrils/mouth, gasping/yawning, wheezing sounds, aquatic turtles floating lopsided.",
        treatment: "Immediate increase in ambient temperature to high end of species preferred optimum range, veterinary nebulization, injectable antibiotics (ceftazidime or enrofloxacin).",
        severity: "Severe",
        urgency: "Urgent reptile vet appointment"
      }
    ],
    consultationTips: [
      "UVB bulbs do not produce heat and stop emitting beneficial rays after 6-12 months even if they still produce visible light.",
      "Aquatic turtles require water heaters, robust canister filtration, and a completely dry haul-out basking platform.",
      "Dust food weekly with calcium carbonate + Vitamin D3 powder to avoid metabolic bone disease (MBD)."
    ]
  }
};

module.exports = {
  animalDatabase
};
