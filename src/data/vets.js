/**
 * Veterinarians Database
 * Certified pet care physicians, specialties, ratings, and booking slot schedules.
 */

const veterinarians = [
  {
    id: "vet-pankaj",
    name: "Dr. Pankaj Kumar, BVSc & AH",
    specialty: "Small Animal Medicine & Surgery",
    rating: 4.9,
    reviewsCount: 312,
    experience: "12 years",
    avatar: "👨‍⚕️",
    badge: "Senior Surgeon",
    bio: "Specializing in canine and feline preventive care, soft tissue surgery, internal medicine, and compassionate geriatrics.",
    availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    timeSlots: ["09:00 AM", "10:30 AM", "11:45 AM", "02:00 PM", "03:30 PM", "04:45 PM"],
    consultationFee: "$45",
    location: "Metro Pet Hospital, West Wing"
  },
  {
    id: "vet-gaurav",
    name: "Dr. Gaurav Pathania, MVSc (Exotics)",
    specialty: "Avian & Exotic Pet Care",
    rating: 4.8,
    reviewsCount: 248,
    experience: "8 years",
    avatar: "👨‍⚕️",
    badge: "Exotics Specialist",
    bio: "Dedicated specialist for birds, reptiles, rabbits, and small pocket pets with advanced training in exotic anesthesia and husbandry.",
    availableDays: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    timeSlots: ["10:00 AM", "11:30 AM", "01:30 PM", "03:00 PM", "04:30 PM"],
    consultationFee: "$55",
    location: "Avian & Exotics Care Wing, Suite 4"
  },
  {
    id: "vet-rohit",
    name: "Dr. Rohit Thakur, DVM, DACVECC",
    specialty: "Emergency & Critical Care",
    rating: 4.9,
    reviewsCount: 420,
    experience: "15 years",
    avatar: "👨‍⚕️",
    badge: "Critical Care Lead",
    bio: "Board-certified specialist in veterinary emergency, trauma response, intensive care, toxin ingestion, and emergency triage.",
    availableDays: ["Monday", "Tuesday", "Wednesday", "Friday", "Saturday", "Sunday"],
    timeSlots: ["08:30 AM", "10:00 AM", "01:00 PM", "02:30 PM", "05:00 PM", "06:30 PM"],
    consultationFee: "$60",
    location: "24/7 Acute Care Trauma Unit"
  },
  {
    id: "vet-ananya",
    name: "Dr. Ananya Sharma, BVSc, CVA",
    specialty: "Veterinary Dermatology & Allergies",
    rating: 4.9,
    reviewsCount: 185,
    experience: "10 years",
    avatar: "👩‍⚕️",
    badge: "Allergy Expert",
    bio: "Focused on treating chronic ear infections, atopic dermatitis, food intolerance, autoimmune conditions, and therapeutic allergy desensitization.",
    availableDays: ["Monday", "Wednesday", "Thursday", "Friday"],
    timeSlots: ["09:30 AM", "11:00 AM", "02:00 PM", "03:30 PM"],
    consultationFee: "$50",
    location: "Clinical Dermatology Center"
  }
];

module.exports = {
  veterinarians
};
