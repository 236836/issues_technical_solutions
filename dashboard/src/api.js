
// One URL variable for the entire backend
const API_BASE_URL = "http://localhost:8070/api";

// Common headers for requests that need authentication
function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
  };
}

export const api = {
  // Check backend connection
  async checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);

      if (response.ok) {
        return await response.json();
      }

      return null;
    } catch (err) {
      return null;
    }
  },

  // Register user
  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to register");
    }

    return data;
  },

  // Login user
  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to login");
    }

    return data;
  },

  // Create issue
  async createIssue(issueData) {
    const response = await fetch(`${API_BASE_URL}/issues`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(issueData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create issue");
    }

    return data;
  },

  // Get all issues
  async getIssues() {
    const response = await fetch(`${API_BASE_URL}/issues`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to get issues");
    }

    return data;
  },
  // Add issue to bookmarks
async addBookmark(issueId) {
  const response = await fetch(`${API_BASE_URL}/bookmarks/${issueId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to bookmark issue");
  }

  return data;
},

// Get logged-in user's bookmarks
async getBookmarks() {
  const response = await fetch(`${API_BASE_URL}/bookmarks`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to get bookmarks");
  }

  return data;
},

// Remove issue from bookmarks
async removeBookmark(issueId) {
  const response = await fetch(`${API_BASE_URL}/bookmarks/${issueId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to remove bookmark");
  }

  return data;
},
};
