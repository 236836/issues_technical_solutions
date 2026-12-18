
import axios from "axios";

const API_BASE_URL = "/api";

function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

// Public categories
export const getCategories = async () => {
  const response = await axios.get(`${API_BASE_URL}/categories`);
  return response.data;
};

export const api = {
  async checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (response.ok) return await response.json();
      return null;
    } catch {
      return null;
    }
  },

  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to register");
    return data;
  },

  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to login");
    return data;
  },

  async createIssue(issueData) {
    return request("/issues", {
      method: "POST",
      body: JSON.stringify(issueData),
    });
  },

  async updateIssue(issueId, issueData) {
    return request(`/issues/${issueId}`, {
      method: "PUT",
      body: JSON.stringify(issueData),
    });
  },

  async deleteIssue(issueId) {
    return request(`/issues/${issueId}`, { method: "DELETE" });
  },

  async getIssues() {
    return request("/issues");
  },

  async addBookmark(issueId) {
    return request(`/bookmarks/${issueId}`, { method: "POST" });
  },

  async getBookmarks() {
    return request("/bookmarks");
  },

  async getPublicBookmarks() {
    const data = await this.getBookmarks();
    return data.public_bookmarks || [];
  },

  async getMyBookmarks() {
    const data = await this.getBookmarks();
    return data.private_bookmarks || [];
  },

  async removeBookmark(issueId) {
    return request(`/bookmarks/${issueId}`, { method: "DELETE" });
  },

  // ADMIN METHODS

  async getAdminStats() {
    return request("/admin/stats");
  },

  async getUsers() {
    return request("/admin/users");
  },

  async getCategories() {
    return request("/categories");
  },

  async createCategory(categoryData) {
    return request("/admin/categories", {
      method: "POST",
      body: JSON.stringify(categoryData),
    });
  },

  async getTags() {
    return request("/tags");
  },

  async createTag(tagData) {
    return request("/admin/tags", {
      method: "POST",
      body: JSON.stringify(tagData),
    });
  },

  async getAdminAnalytics() {
    return request("/admin/analytics");
  },
};
