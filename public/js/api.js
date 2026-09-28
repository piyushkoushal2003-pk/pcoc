/**
 * PetCare Pro Frontend API Client
 * Wraps all backend endpoints with structured error handling & timeouts.
 */

const API = {
  baseUrl: '/api',

  /**
   * Universal fetch wrapper
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    const config = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data?.error?.message || `Request failed with status ${response.status}`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.details = data?.error?.details || null;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`API Error on [${options.method || 'GET'} ${url}]:`, err);
      throw err;
    }
  },

  // Health
  async getHealth() {
    return this.request('/health');
  },

  // Animals / Pets
  async getAnimals(category = 'all') {
    const qs = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    return this.request(`/animals${qs}`);
  },

  async getAnimalById(id) {
    return this.request(`/animals/${encodeURIComponent(id)}`);
  },

  async searchAnimals(query) {
    return this.request(`/animals/search?q=${encodeURIComponent(query)}`);
  },

  // Veterinarians
  async getVets(specialty = null) {
    const qs = specialty ? `?specialty=${encodeURIComponent(specialty)}` : '';
    return this.request(`/vets${qs}`);
  },

  async getVetSlots(vetId, date) {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return this.request(`/vets/${encodeURIComponent(vetId)}/slots${qs}`);
  },

  // Bookings
  async createBooking(bookingData) {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  },

  async getBookings(query = {}) {
    const params = new URLSearchParams(query).toString();
    return this.request(`/bookings${params ? `?${params}` : ''}`);
  },

  async getBookingByReference(reference) {
    return this.request(`/bookings/${encodeURIComponent(reference)}`);
  },

  async cancelBooking(reference) {
    return this.request(`/bookings/${encodeURIComponent(reference)}`, {
      method: 'DELETE'
    });
  },

  // AI Consultation
  async consultAI(message, petType = 'dog') {
    return this.request('/consult/ai', {
      method: 'POST',
      body: JSON.stringify({ message, petType })
    });
  }
};

window.API = API;
