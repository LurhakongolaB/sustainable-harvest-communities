/**
 * REST API client logic for SUHACO web application
 */

// Since we run on the same Origin and Port (3000), relative API fetches are extremely safe
const API_BASE = "/api";

export function getAuthToken(): string | null {
  return localStorage.getItem("suhaco_admin_token");
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem("suhaco_admin_token", token);
  } else {
    localStorage.removeItem("suhaco_admin_token");
  }
}

export function getAdminUser(): any | null {
  const userStr = localStorage.getItem("suhaco_admin_user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
}

export function setAdminUser(user: any | null): void {
  if (user) {
    localStorage.setItem("suhaco_admin_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("suhaco_admin_user");
  }
}

async function fetchAPI<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = "Something went wrong";
    try {
      const errJSON = await response.json();
      errorMsg = errJSON.error || errorMsg;
    } catch (e) {}
    throw new Error(errorMsg);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Authentication
  async login(email: string, passwordString: string) {
    const data = await fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: passwordString })
    });
    if (data.token) {
      setAuthToken(data.token);
      setAdminUser(data.user);
    }
    return data;
  },

  logout() {
    setAuthToken(null);
    setAdminUser(null);
  },

  // Stats
  async getStats() {
    return fetchAPI("/stats");
  },

  async updateStats(statsData: any) {
    return fetchAPI("/stats", {
      method: "POST",
      body: JSON.stringify(statsData)
    });
  },

  // Programs
  async getPrograms() {
    return fetchAPI("/programs");
  },

  async createProgram(program: any) {
    return fetchAPI("/programs", {
      method: "POST",
      body: JSON.stringify(program)
    });
  },

  async updateProgram(id: string, updates: any) {
    return fetchAPI(`/programs/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates)
    });
  },

  async deleteProgram(id: string) {
    return fetchAPI(`/programs/${id}`, {
      method: "DELETE"
    });
  },

  // Locations
  async getLocations() {
    return fetchAPI("/locations");
  },

  async addLocation(loc: any) {
    return fetchAPI("/locations", {
      method: "POST",
      body: JSON.stringify(loc)
    });
  },

  // Volunteers
  async getVolunteers() {
    return fetchAPI("/volunteers");
  },

  async submitVolunteer(appData: any) {
    return fetchAPI("/volunteers", {
      method: "POST",
      body: JSON.stringify(appData)
    });
  },

  async updateVolunteerStatus(id: string, status: string) {
    return fetchAPI(`/volunteers/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
  },

  async volunteerLogin(email: string, passwordString: string) {
    return fetchAPI("/volunteers/login", {
      method: "POST",
      body: JSON.stringify({ email, password: passwordString })
    });
  },

  async updateVolunteerTaskStatus(volunteerId: string, taskId: string, status: string) {
    return fetchAPI(`/volunteers/${volunteerId}/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
  },

  async assignCustomTask(volunteerId: string, taskData: any) {
    return fetchAPI(`/volunteers/${volunteerId}/tasks`, {
      method: "POST",
      body: JSON.stringify(taskData)
    });
  },

  async deleteVolunteerTask(volunteerId: string, taskId: string) {
    return fetchAPI(`/volunteers/${volunteerId}/tasks/${taskId}`, {
      method: "DELETE"
    });
  },

  // Donations
  async getDonations() {
    return fetchAPI("/donations");
  },

  async submitDonation(donationData: any) {
    return fetchAPI("/donations", {
      method: "POST",
      body: JSON.stringify(donationData)
    });
  },

  // Contacts
  async getContacts() {
    return fetchAPI("/contacts");
  },

  async submitContact(msgData: any) {
    return fetchAPI("/contacts", {
      method: "POST",
      body: JSON.stringify(msgData)
    });
  },

  async updateContactStatus(id: string, status: string) {
    return fetchAPI(`/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
  },

  // Newsletter
  async getNewsletter() {
    return fetchAPI("/newsletter");
  },

  async submitNewsletter(email: string) {
    return fetchAPI("/newsletter", {
      method: "POST",
      body: JSON.stringify({ email })
    });
  },

  // Testimonials
  async getTestimonials() {
    return fetchAPI("/testimonials");
  },

  async submitTestimonial(testiData: any) {
    return fetchAPI("/testimonials", {
      method: "POST",
      body: JSON.stringify(testiData)
    });
  },

  async updateTestimonial(id: string, updates: any) {
    return fetchAPI(`/testimonials/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates)
    });
  },

  async deleteTestimonial(id: string) {
    return fetchAPI(`/testimonials/${id}`, {
      method: "DELETE"
    });
  },

  // Gallery
  async getGallery() {
    return fetchAPI("/gallery");
  },

  async uploadGalleryPhoto(photoData: any) {
    return fetchAPI("/gallery", {
      method: "POST",
      body: JSON.stringify(photoData)
    });
  },

  // AI Chat Assistant
  async askAssistant(message: string, chatHistory: { role: 'user' | 'model', text: string }[]) {
    return fetchAPI("/assistant/chat", {
      method: "POST",
      body: JSON.stringify({ message, chatHistory })
    });
  }
};
