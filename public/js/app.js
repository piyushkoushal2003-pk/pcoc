/**
 * PetCare Pro Main Application Controller
 */

// Application State
const state = {
  currentSection: 'home',
  selectedVet: null,
  vets: [],
  animals: [],
  activeChatPet: 'dog',
  chatHistory: [],
  debounceTimer: null
};

// Toast Notification System
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = type === 'success' ? '✅' :
               type === 'warning' ? '⚠️' :
               type === 'danger' ? '🚨' : 'ℹ️';

  toast.innerHTML = `
    <div class="mr-3 text-xl">${icon}</div>
    <div class="flex-1">
      <div class="text-sm font-medium text-gray-800">${message}</div>
    </div>
    <button class="ml-2 text-gray-400 hover:text-gray-600 text-sm font-bold close-toast">&times;</button>
  `;

  toast.querySelector('.close-toast').addEventListener('click', () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 200);
  });

  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 200);
    }
  }, duration);
}

// Navigation
function showSection(sectionId) {
  state.currentSection = sectionId;

  // Toggle sections
  document.querySelectorAll('.section-content').forEach(section => {
    section.classList.toggle('hidden', section.id !== sectionId);
  });

  // Update nav buttons
  document.querySelectorAll('.nav-link').forEach(btn => {
    const target = btn.getAttribute('data-target');
    if (target === sectionId) {
      btn.classList.add('text-blue-600', 'font-semibold', 'active');
      btn.classList.remove('text-gray-600');
    } else {
      btn.classList.remove('text-blue-600', 'font-semibold', 'active');
      btn.classList.add('text-gray-600');
    }
  });

  // Scroll to top of section smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Section specific triggers
  if (sectionId === 'vet-booking' && state.vets.length === 0) {
    loadVeterinarians();
  } else if (sectionId === 'pet-database' && state.animals.length === 0) {
    loadPetDatabase();
  } else if (sectionId === 'my-bookings') {
    loadRecentBookings();
  }
}

// Mobile Menu Toggle
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
}

function closeMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.add('hidden');
}

// ==========================================
// 1. AI Consultation Logic
// ==========================================
async function sendChatMessage(customText = null) {
  const input = document.getElementById('chat-input');
  const message = (customText || (input ? input.value : '')).trim();

  if (!message) return;

  if (input) input.value = '';

  // Append user message
  appendUserMessage(message);

  // Show typing indicator
  showTypingIndicator();

  try {
    const response = await window.API.consultAI(message, state.activeChatPet);
    hideTypingIndicator();

    if (response?.data) {
      appendAIMessage(response.data);
    } else {
      appendSimpleAIMessage("I'm sorry, I couldn't evaluate those symptoms properly. Please consult a licensed vet.");
    }
  } catch (err) {
    hideTypingIndicator();
    appendSimpleAIMessage(`⚠️ ${err.message || 'Error communicating with AI consultation service. Please try again.'}`);
    showToast('Failed to reach AI triage server', 'danger');
  }
}

function appendUserMessage(text) {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-message flex items-start justify-end space-x-2 sm:space-x-3 mb-4';
  div.innerHTML = `
    <div class="bg-blue-600 text-white rounded-2xl rounded-tr-none px-4 py-3 max-w-sm sm:max-w-md shadow-sm">
      <p class="text-sm leading-relaxed">${escapeHtml(text)}</p>
    </div>
    <div class="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
      You
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendSimpleAIMessage(text) {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-message flex items-start space-x-2 sm:space-x-3 mb-4';
  div.innerHTML = `
    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-base flex-shrink-0">
      🤖
    </div>
    <div class="bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-tl-none p-4 max-w-md shadow-sm">
      <p class="text-sm leading-relaxed">${escapeHtml(text)}</p>
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendAIMessage(data) {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-message flex items-start space-x-2 sm:space-x-3 mb-4';

  const badgeClass = data.isEmergency 
    ? 'bg-red-600 text-white animate-pulse'
    : data.badgeColor === 'orange'
    ? 'bg-orange-100 text-orange-800 border border-orange-200'
    : 'bg-blue-100 text-blue-800 border border-blue-200';

  let emergenciesHtml = '';
  if (data.emergencyWarnings && data.emergencyWarnings.length > 0) {
    emergenciesHtml = `
      <div class="bg-red-50 border-l-4 border-red-600 p-3 rounded-r-lg mb-3">
        ${data.emergencyWarnings.map(w => `
          <div class="font-bold text-red-800 text-xs sm:text-sm flex items-center">
            <span class="mr-1">🚨</span> ${escapeHtml(w.title)}
          </div>
          <div class="text-xs text-red-700 mt-1">${escapeHtml(w.action)}</div>
        `).join('')}
      </div>
    `;
  }

  let symptomsHtml = '';
  if (data.matchedSymptoms && data.matchedSymptoms.length > 0) {
    symptomsHtml = `
      <div class="mb-3">
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Identified Symptoms:</span>
        <div class="flex flex-wrap gap-1.5 mt-1">
          ${data.matchedSymptoms.map(s => `
            <span class="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full border border-gray-200">
              ${escapeHtml(s.symptom)} (${escapeHtml(s.urgency)})
            </span>
          `).join('')}
        </div>
      </div>
    `;
  }

  let conditionsHtml = '';
  if (data.suggestedConditions && data.suggestedConditions.length > 0) {
    conditionsHtml = `
      <div class="mb-3">
        <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Potential Considerations:</span>
        <div class="space-y-1.5 mt-1">
          ${data.suggestedConditions.map(c => `
            <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-100 text-xs">
              <div class="font-semibold text-gray-800">${escapeHtml(c.name)} <span class="text-gray-500 font-normal">(${escapeHtml(c.severity)})</span></div>
              <div class="text-gray-600 mt-0.5"><strong class="text-gray-700">Recommended Care:</strong> ${escapeHtml(c.treatment)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  let homeCareHtml = '';
  if (data.homeCareSteps && data.homeCareSteps.length > 0) {
    homeCareHtml = `
      <div class="bg-blue-50 border border-blue-100 rounded-lg p-2.5 mb-3 text-xs">
        <div class="font-semibold text-blue-900 mb-1 flex items-center">
          <span class="mr-1">📋</span> First Aid & Monitoring Checklist:
        </div>
        <ul class="space-y-1 text-blue-800">
          ${data.homeCareSteps.map(step => `<li>• ${escapeHtml(step)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  // Pre-fill booking button
  const prefillReason = encodeURIComponent(`AI Triage: ${data.triageLevel} for suspected symptoms in ${data.detectedSpecies}`);

  div.innerHTML = `
    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-base flex-shrink-0">
      ${data.petEmoji || '🤖'}
    </div>
    <div class="bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-tl-none p-4 max-w-lg shadow-sm">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-medium text-gray-500">Triage Assessment</span>
        <span class="text-xs px-2.5 py-0.5 rounded-full font-bold ${badgeClass}">${escapeHtml(data.triageLevel)}</span>
      </div>

      ${emergenciesHtml}
      ${symptomsHtml}
      ${conditionsHtml}
      ${homeCareHtml}

      <div class="mt-3 pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <span class="text-[11px] text-gray-400">Spec: ${escapeHtml(data.recommendedSpecialty)}</span>
        <button 
          onclick="prefillAndOpenBooking('${escapeHtml(data.detectedSpecies).toLowerCase()}', '${prefillReason}')" 
          class="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors text-center shadow-sm">
          🗓️ Schedule Vet Consultation
        </button>
      </div>

      <div class="text-[10px] text-gray-400 italic mt-2">
        ℹ️ ${escapeHtml(data.disclaimer)}
      </div>
    </div>
  `;

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function showTypingIndicator() {
  const container = document.getElementById('chat-messages');
  let indicator = document.getElementById('typing-indicator');
  if (indicator) indicator.remove();

  indicator = document.createElement('div');
  indicator.id = 'typing-indicator';
  indicator.className = 'chat-message flex items-center space-x-2 mb-4';
  indicator.innerHTML = `
    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">🤖</div>
    <div class="bg-gray-100 rounded-2xl rounded-tl-none px-4 py-2.5 flex items-center space-x-1">
      <div class="w-2 h-2 rounded-full bg-gray-400 typing-dot"></div>
      <div class="w-2 h-2 rounded-full bg-gray-400 typing-dot"></div>
      <div class="w-2 h-2 rounded-full bg-gray-400 typing-dot"></div>
      <span class="text-xs text-gray-500 ml-2">Evaluating symptoms...</span>
    </div>
  `;
  container.appendChild(indicator);
  container.scrollTop = container.scrollHeight;
}

function hideTypingIndicator() {
  const indicator = document.getElementById('typing-indicator');
  if (indicator) indicator.remove();
}

function selectPetFilter(petType) {
  state.activeChatPet = petType;
  document.querySelectorAll('.pet-pill').forEach(btn => {
    if (btn.getAttribute('data-pet') === petType) {
      btn.classList.add('bg-blue-600', 'text-white');
      btn.classList.remove('bg-gray-100', 'text-gray-700');
    } else {
      btn.classList.remove('bg-blue-600', 'text-white');
      btn.classList.add('bg-gray-100', 'text-gray-700');
    }
  });
}

// ==========================================
// 2. Veterinarians & Booking Logic
// ==========================================
async function loadVeterinarians() {
  const listContainer = document.getElementById('vet-list');
  if (!listContainer) return;

  listContainer.innerHTML = `
    <div class="p-8 text-center text-gray-400 text-sm">
      <div class="animate-spin inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mb-2"></div>
      <div>Loading certified veterinarians...</div>
    </div>
  `;

  try {
    const res = await window.API.getVets();
    state.vets = res.data || [];

    if (state.vets.length === 0) {
      listContainer.innerHTML = '<div class="text-gray-500 p-4 text-sm">No veterinarians currently on schedule.</div>';
      return;
    }

    listContainer.innerHTML = '';
    state.vets.forEach((vet, index) => {
      const card = document.createElement('div');
      card.id = `vet-card-${vet.id}`;
      card.className = 'border-2 border-gray-200 rounded-xl p-4 hover:border-blue-400 transition-all cursor-pointer bg-white';
      card.onclick = () => selectVetCard(vet.id);

      card.innerHTML = `
        <div class="flex items-start justify-between">
          <div class="flex items-center space-x-3">
            <div class="text-3xl p-2 bg-blue-50 rounded-xl">${vet.avatar}</div>
            <div>
              <div class="flex items-center space-x-2">
                <h4 class="font-bold text-gray-800 text-base">${escapeHtml(vet.name)}</h4>
                <span class="text-[11px] bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">${escapeHtml(vet.badge)}</span>
              </div>
              <p class="text-xs text-blue-600 font-medium">${escapeHtml(vet.specialty)}</p>
              <div class="flex items-center space-x-2 mt-1 text-xs text-gray-500">
                <span class="text-yellow-500">⭐ ${vet.rating}</span>
                <span>(${vet.reviewsCount} reviews)</span>
                <span>• ${vet.experience}</span>
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm font-bold text-green-700">${vet.consultationFee}</div>
            <div class="text-[10px] text-gray-400">per visit</div>
          </div>
        </div>
        <p class="text-xs text-gray-500 mt-2 line-clamp-2">${escapeHtml(vet.bio)}</p>
        <div class="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
          <span>📍 ${escapeHtml(vet.location)}</span>
          <span class="text-blue-600 font-medium">Select Physician &rarr;</span>
        </div>
      `;

      listContainer.appendChild(card);
    });

    // Auto-select first vet
    if (state.vets.length > 0) {
      selectVetCard(state.vets[0].id);
    }
  } catch (err) {
    listContainer.innerHTML = `<div class="text-red-500 p-4 text-sm">Failed to load veterinarians: ${err.message}</div>`;
  }
}

async function selectVetCard(vetId) {
  state.selectedVet = state.vets.find(v => v.id === vetId);
  if (!state.selectedVet) return;

  // Highlight selected card
  document.querySelectorAll('#vet-list > div').forEach(card => {
    card.classList.remove('border-blue-600', 'bg-blue-50/50', 'ring-2', 'ring-blue-500/20');
    card.classList.add('border-gray-200');
  });

  const activeCard = document.getElementById(`vet-card-${vetId}`);
  if (activeCard) {
    activeCard.classList.add('border-blue-600', 'bg-blue-50/50', 'ring-2', 'ring-blue-500/20');
    activeCard.classList.remove('border-gray-200');
  }

  // Update hidden vet field
  const vetInput = document.getElementById('booking-vet-id');
  if (vetInput) vetInput.value = vetId;

  // Update Doctor indicator badge in form
  const indicator = document.getElementById('selected-vet-display');
  if (indicator) {
    indicator.innerHTML = `
      <div class="flex items-center space-x-2 text-sm text-blue-800 font-medium">
        <span>👨‍⚕️ ${escapeHtml(state.selectedVet.name)}</span>
        <span class="text-xs text-gray-500">(${escapeHtml(state.selectedVet.specialty)})</span>
      </div>
    `;
  }

  // Reload available slots for current date
  const dateInput = document.getElementById('booking-date');
  if (dateInput && dateInput.value) {
    await updateAvailableTimeSlots(dateInput.value);
  }
}

async function updateAvailableTimeSlots(dateStr) {
  const slotSelect = document.getElementById('booking-time-slot');
  if (!slotSelect || !state.selectedVet) return;

  slotSelect.innerHTML = '<option value="">Checking availability...</option>';

  try {
    const res = await window.API.getVetSlots(state.selectedVet.id, dateStr);
    slotSelect.innerHTML = '';

    if (!res.isAvailable || !res.timeSlots || res.timeSlots.length === 0) {
      slotSelect.innerHTML = `<option value="">Dr. ${state.selectedVet.name.split(' ')[1]} is not available on this day. Please select another date.</option>`;
      return;
    }

    slotSelect.innerHTML = '<option value="">Select an available time slot</option>';
    res.timeSlots.forEach(slot => {
      const opt = document.createElement('option');
      opt.value = slot;
      opt.textContent = slot;
      slotSelect.appendChild(opt);
    });
  } catch (err) {
    slotSelect.innerHTML = '<option value="">Error loading slots</option>';
  }
}

async function handleBookingSubmit(event) {
  event.preventDefault();

  const submitBtn = document.getElementById('submit-booking-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Scheduling...';
  }

  const formData = {
    petName: document.getElementById('booking-pet-name').value.trim(),
    petType: document.getElementById('booking-pet-type').value,
    petBreed: document.getElementById('booking-pet-breed').value.trim(),
    ownerName: document.getElementById('booking-owner-name').value.trim(),
    ownerEmail: document.getElementById('booking-owner-email').value.trim(),
    ownerPhone: document.getElementById('booking-owner-phone').value.trim(),
    vetId: state.selectedVet ? state.selectedVet.id : 'vet-pankaj',
    date: document.getElementById('booking-date').value,
    timeSlot: document.getElementById('booking-time-slot').value,
    reason: document.getElementById('booking-reason').value.trim()
  };

  try {
    const res = await window.API.createBooking(formData);
    if (res.success && res.data) {
      showToast(`Appointment scheduled! Ref: ${res.data.reference}`, 'success', 6000);
      showBookingConfirmationModal(res.data);
      document.getElementById('booking-form').reset();
    }
  } catch (err) {
    showToast(err.message || 'Failed to submit appointment.', 'danger');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Confirm Appointment';
    }
  }
}

function showBookingConfirmationModal(booking) {
  const modal = document.getElementById('booking-confirmation-modal');
  const detailsContainer = document.getElementById('modal-booking-details');

  if (modal && detailsContainer) {
    detailsContainer.innerHTML = `
      <div class="bg-green-50 border border-green-200 rounded-xl p-4 text-center mb-4">
        <div class="text-3xl mb-1">🎉</div>
        <h4 class="font-bold text-green-900 text-lg">Appointment Confirmed!</h4>
        <p class="text-xs text-green-700 mt-1">A confirmation has been logged to our clinic records.</p>
        <div class="mt-3 inline-block bg-white border border-green-300 px-3 py-1.5 rounded-lg text-sm font-mono font-bold text-green-800">
          Ref: ${escapeHtml(booking.reference)}
        </div>
      </div>

      <div class="space-y-2 text-xs sm:text-sm text-gray-700">
        <div class="flex justify-between py-1 border-b"><span class="text-gray-500">Patient:</span> <span class="font-semibold">${escapeHtml(booking.petName)} (${escapeHtml(booking.petType)})</span></div>
        <div class="flex justify-between py-1 border-b"><span class="text-gray-500">Veterinarian:</span> <span class="font-semibold">${escapeHtml(booking.vetName)}</span></div>
        <div class="flex justify-between py-1 border-b"><span class="text-gray-500">Specialty:</span> <span>${escapeHtml(booking.specialty)}</span></div>
        <div class="flex justify-between py-1 border-b"><span class="text-gray-500">Date & Time:</span> <span class="font-semibold text-blue-600">${escapeHtml(booking.date)} at ${escapeHtml(booking.timeSlot)}</span></div>
        <div class="flex justify-between py-1 border-b"><span class="text-gray-500">Location:</span> <span>${escapeHtml(booking.location)}</span></div>
        <div class="flex justify-between py-1 border-b"><span class="text-gray-500">Owner:</span> <span>${escapeHtml(booking.ownerName)} (${escapeHtml(booking.ownerEmail)})</span></div>
        <div class="flex justify-between py-1"><span class="text-gray-500">Consultation Fee:</span> <span class="font-bold text-green-700">${escapeHtml(booking.consultationFee)}</span></div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function prefillAndOpenBooking(petType, encodedReason) {
  showSection('vet-booking');

  const petTypeSelect = document.getElementById('booking-pet-type');
  if (petTypeSelect && petType) {
    petTypeSelect.value = petType;
  }

  const reasonInput = document.getElementById('booking-reason');
  if (reasonInput && encodedReason) {
    reasonInput.value = decodeURIComponent(encodedReason);
  }

  showToast('Booking details pre-filled from your AI consultation', 'info');
}

// ==========================================
// 3. My Bookings Lookup & Cancellation
// ==========================================
async function lookupBookings() {
  const query = document.getElementById('lookup-input').value.trim();
  const resultsContainer = document.getElementById('lookup-results');

  if (!query) {
    showToast('Please enter an appointment reference or email address', 'warning');
    return;
  }

  resultsContainer.innerHTML = '<div class="text-gray-500 text-center py-4 text-sm">Searching bookings...</div>';

  try {
    const isEmail = query.includes('@');
    const params = isEmail ? { email: query } : { reference: query };
    const res = await window.API.getBookings(params);

    if (!res.data || res.data.length === 0) {
      resultsContainer.innerHTML = `
        <div class="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center text-gray-500 text-sm">
          No appointments found matching "<strong>${escapeHtml(query)}</strong>".
        </div>
      `;
      return;
    }

    resultsContainer.innerHTML = res.data.map(b => `
      <div class="bg-white border rounded-xl p-4 shadow-sm hover:shadow transition-shadow">
        <div class="flex items-start justify-between">
          <div>
            <div class="flex items-center space-x-2">
              <span class="font-mono font-bold text-blue-600 text-sm">${escapeHtml(b.reference)}</span>
              <span class="text-xs px-2 py-0.5 rounded-full font-medium ${b.status === 'Confirmed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                ${escapeHtml(b.status)}
              </span>
            </div>
            <h4 class="font-bold text-gray-800 mt-1">${escapeHtml(b.petName)} (${escapeHtml(b.petType)})</h4>
            <p class="text-xs text-gray-500">With ${escapeHtml(b.vetName)}</p>
          </div>
          <div class="text-right">
            <div class="text-sm font-semibold text-gray-800">${escapeHtml(b.date)}</div>
            <div class="text-xs text-blue-600">${escapeHtml(b.timeSlot)}</div>
          </div>
        </div>

        <div class="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
          <span class="text-gray-500">Reason: ${escapeHtml(b.reason)}</span>
          ${b.status === 'Confirmed' ? `
            <button onclick="cancelBooking('${escapeHtml(b.reference)}')" class="text-red-600 hover:text-red-800 font-medium">
              Cancel Appointment
            </button>
          ` : '<span class="text-gray-400">Cancelled</span>'}
        </div>
      </div>
    `).join('');
  } catch (err) {
    resultsContainer.innerHTML = `<div class="text-red-500 text-sm p-4">Error searching bookings: ${err.message}</div>`;
  }
}

async function cancelBooking(reference) {
  if (!confirm(`Are you sure you want to cancel appointment ${reference}?`)) return;

  try {
    const res = await window.API.cancelBooking(reference);
    showToast(`Appointment ${reference} cancelled`, 'warning');
    lookupBookings();
  } catch (err) {
    showToast(`Failed to cancel: ${err.message}`, 'danger');
  }
}

async function loadRecentBookings() {
  const container = document.getElementById('recent-bookings-list');
  if (!container) return;

  try {
    const res = await window.API.getBookings();
    if (!res.data || res.data.length === 0) {
      container.innerHTML = '<div class="text-gray-400 text-sm text-center py-4">No appointments recorded yet.</div>';
      return;
    }

    container.innerHTML = res.data.slice(0, 3).map(b => `
      <div class="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs flex justify-between items-center">
        <div>
          <span class="font-mono font-bold text-blue-600">${escapeHtml(b.reference)}</span>
          <span class="font-semibold text-gray-700 ml-2">${escapeHtml(b.petName)}</span>
          <span class="text-gray-500">(${escapeHtml(b.vetName)})</span>
        </div>
        <div class="text-right">
          <span class="text-gray-600">${escapeHtml(b.date)}</span>
          <span class="ml-2 font-medium ${b.status === 'Confirmed' ? 'text-green-600' : 'text-red-500'}">${escapeHtml(b.status)}</span>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="text-gray-400 text-xs text-center">Unable to load recent appointments.</div>`;
  }
}

// ==========================================
// 4. Animal Live Search ("Find My Pet")
// ==========================================
function onAnimalSearchInput() {
  const query = document.getElementById('animal-search-input').value.trim();
  const suggestions = document.getElementById('search-suggestions');

  clearTimeout(state.debounceTimer);

  if (query.length < 2) {
    suggestions.classList.add('hidden');
    return;
  }

  state.debounceTimer = setTimeout(async () => {
    try {
      const res = await window.API.searchAnimals(query);
      if (res.results && res.results.length > 0) {
        suggestions.innerHTML = res.results.slice(0, 5).map(item => `
          <div class="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 flex items-center justify-between"
               onclick="selectSearchResult('${item.animal.id}')">
            <div class="flex items-center space-x-3">
              <span class="text-2xl">${item.animal.emoji}</span>
              <div>
                <div class="font-semibold text-gray-800 text-sm capitalize">${escapeHtml(item.animal.name)}</div>
                <div class="text-xs text-gray-500">${escapeHtml(item.animal.category)}</div>
              </div>
            </div>
            <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">View Guide &rarr;</span>
          </div>
        `).join('');
        suggestions.classList.remove('hidden');
      } else {
        suggestions.innerHTML = `<div class="p-4 text-xs text-gray-500 text-center">No exact species match found for "${escapeHtml(query)}". Try "Dog", "Cat", "Parrot", "Rabbit", etc.</div>`;
        suggestions.classList.remove('hidden');
      }
    } catch (err) {
      console.error(err);
    }
  }, 250);
}

async function selectSearchResult(animalId) {
  const suggestions = document.getElementById('search-suggestions');
  if (suggestions) suggestions.classList.add('hidden');

  const results = document.getElementById('animal-results');

  try {
    const res = await window.API.getAnimalById(animalId);
    const animal = res.data;

    document.getElementById('animal-header').innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center space-x-4">
          <div class="text-5xl sm:text-6xl p-3 bg-white/20 rounded-2xl backdrop-blur-sm">${animal.emoji}</div>
          <div>
            <div class="flex items-center space-x-2">
              <h2 class="text-2xl sm:text-3xl font-bold capitalize">${escapeHtml(animal.name)}</h2>
              <span class="text-xs bg-white/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold">${escapeHtml(animal.category)}</span>
            </div>
            <p class="mt-1 text-sm text-blue-50 max-w-xl">${escapeHtml(animal.description)}</p>
          </div>
        </div>
        <button onclick="prefillAndOpenBooking('${animal.id}', 'Species Consultation for ${animal.name}')" 
                class="bg-white text-blue-700 hover:bg-blue-50 px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-all whitespace-nowrap">
          Book Specialized Vet
        </button>
      </div>
    `;

    // Common Health Issues
    document.getElementById('health-issues').innerHTML = animal.diseases.map(disease => {
      const isSevere = disease.severity.includes('Severe') || disease.severity.includes('Critical');
      const badgeStyle = isSevere ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

      return `
        <div class="border border-gray-200 rounded-xl p-4 bg-white hover:border-blue-300 transition-colors">
          <div class="flex justify-between items-start mb-2">
            <h4 class="font-bold text-gray-800 text-sm sm:text-base">${escapeHtml(disease.name)}</h4>
            <span class="text-xs px-2.5 py-0.5 rounded-full font-medium ${badgeStyle}">${escapeHtml(disease.severity)}</span>
          </div>
          <p class="text-xs text-gray-600 mb-1.5"><strong class="text-gray-700">Symptoms:</strong> ${escapeHtml(disease.symptoms)}</p>
          <p class="text-xs text-gray-600"><strong class="text-gray-700">Clinical Protocol:</strong> ${escapeHtml(disease.treatment)}</p>
          <div class="mt-2 text-right">
            <button onclick="sendChatMessage('Tell me about ${escapeHtml(disease.name)} in ${escapeHtml(animal.name)}'); showSection('ai-chat')"
                    class="text-xs text-blue-600 hover:text-blue-800 font-medium">
              Ask AI Assistant about this condition &rarr;
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Consultation Tips
    document.getElementById('consultation-suggestions').innerHTML = `
      <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h4 class="font-bold text-blue-900 mb-2 text-sm flex items-center">
          <span class="mr-2">💡</span> Species Care & Daily Tips
        </h4>
        <ul class="space-y-1.5 text-xs text-blue-800">
          ${animal.consultationTips.map(tip => `<li>• ${escapeHtml(tip)}</li>`).join('')}
        </ul>
      </div>

      <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-3">
        <h4 class="font-bold text-amber-900 mb-1 text-sm flex items-center">
          <span class="mr-2">⚠️</span> Red Flags Requiring Urgent Care
        </h4>
        <ul class="text-xs text-amber-800 space-y-1">
          <li>• Refusing food/water for more than 24 hours</li>
          <li>• Open-mouth panting or labored breathing</li>
          <li>• Sudden collapse, severe unresponsiveness, or seizures</li>
        </ul>
      </div>
    `;

    results.classList.remove('hidden');
  } catch (err) {
    showToast(`Error retrieving species details: ${err.message}`, 'danger');
  }
}

// ==========================================
// 5. Pet Health Database Explorer
// ==========================================
async function loadPetDatabase(category = 'all') {
  const container = document.getElementById('pet-database-content');
  if (!container) return;

  container.innerHTML = `
    <div class="col-span-full p-8 text-center text-gray-400 text-sm">
      <div class="animate-spin inline-block w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full mb-2"></div>
      <div>Loading medical database...</div>
    </div>
  `;

  try {
    const res = await window.API.getAnimals(category);
    state.animals = res.data || [];

    if (state.animals.length === 0) {
      container.innerHTML = '<div class="col-span-full text-center text-gray-500 p-8">No records found.</div>';
      return;
    }

    container.innerHTML = '';
    state.animals.forEach(animal => {
      animal.diseases.forEach(disease => {
        const isSevere = disease.severity.includes('Severe') || disease.severity.includes('Critical');
        const badgeColor = isSevere ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800';

        const card = document.createElement('div');
        card.className = `pet-card bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow ${animal.id}`;
        card.innerHTML = `
          <div class="flex items-center space-x-3 mb-3">
            <span class="text-3xl">${animal.emoji}</span>
            <div>
              <span class="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full uppercase tracking-wider">${animal.category}</span>
              <h3 class="font-bold text-gray-900 text-base mt-0.5">${escapeHtml(disease.name)}</h3>
            </div>
          </div>
          <div class="space-y-2 text-xs text-gray-600 mb-4">
            <div>
              <span class="font-semibold text-gray-700">Symptoms:</span>
              <p class="mt-0.5">${escapeHtml(disease.symptoms)}</p>
            </div>
            <div>
              <span class="font-semibold text-gray-700">Recommended Treatment:</span>
              <p class="mt-0.5">${escapeHtml(disease.treatment)}</p>
            </div>
          </div>
          <div class="pt-3 border-t border-gray-100 flex items-center justify-between">
            <span class="text-xs px-2.5 py-0.5 rounded-full font-semibold ${badgeColor}">${escapeHtml(disease.severity)}</span>
            <button onclick="prefillAndOpenBooking('${animal.id}', 'Diagnosis: ${escapeHtml(disease.name)} in ${escapeHtml(animal.name)}')" 
                    class="text-xs text-blue-600 hover:text-blue-800 font-medium">
              Consult Vet &rarr;
            </button>
          </div>
        `;
        container.appendChild(card);
      });
    });
  } catch (err) {
    container.innerHTML = `<div class="col-span-full text-red-500 text-sm text-center p-8">Failed to load pet database: ${err.message}</div>`;
  }
}

function filterPets(category) {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    const isTarget = btn.getAttribute('data-category') === category;
    btn.classList.toggle('bg-purple-600', isTarget);
    btn.classList.toggle('text-white', isTarget);
    btn.classList.toggle('bg-gray-100', !isTarget);
    btn.classList.toggle('text-gray-700', !isTarget);
  });

  loadPetDatabase(category);
}

// ==========================================
// 6. Server Health Indicator
// ==========================================
async function checkServerHealth() {
  const dot = document.getElementById('server-status-dot');
  const text = document.getElementById('server-status-text');

  try {
    const health = await window.API.getHealth();
    if (dot) {
      dot.classList.remove('bg-red-500', 'bg-yellow-500');
      dot.classList.add('bg-green-500');
    }
    if (text) text.textContent = `Server: Online (${health.uptime} uptime)`;
  } catch (err) {
    if (dot) {
      dot.classList.remove('bg-green-500', 'bg-yellow-500');
      dot.classList.add('bg-red-500');
    }
    if (text) text.textContent = 'Server: Offline / Error';
  }
}

// Utility: HTML escaping
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  // Set min date for booking to today
  const dateInput = document.getElementById('booking-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
    dateInput.addEventListener('change', (e) => updateAvailableTimeSlots(e.target.value));
  }

  // Booking form submission listener
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', handleBookingSubmit);
  }

  // Chat enter listener
  const chatInput = document.getElementById('chat-input');
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendChatMessage();
      }
    });
  }

  // Animal search input listener
  const searchInput = document.getElementById('animal-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', onAnimalSearchInput);
  }

  // Dismiss suggestions on outside click
  document.addEventListener('click', (e) => {
    const suggestions = document.getElementById('search-suggestions');
    const input = document.getElementById('animal-search-input');
    if (suggestions && input && !suggestions.contains(e.target) && e.target !== input) {
      suggestions.classList.add('hidden');
    }
  });

  // Check server health
  checkServerHealth();
  setInterval(checkServerHealth, 30000); // Check every 30s
});
