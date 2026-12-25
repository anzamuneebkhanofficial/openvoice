import { apiRequest } from "./client";

/**
 * Live OpenVoice API Service Layer
 * Connects directly to Express + Prisma + PostgreSQL backend via NEXT_PUBLIC_API_URL.
 */

export const authApi = {
  register: (payload) =>
    apiRequest("/auth/register", { method: "POST", body: payload }),
  login: (payload) =>
    apiRequest("/auth/login", { method: "POST", body: payload }),
  logout: () => apiRequest("/auth/logout", { method: "POST" }),
  logoutAll: () => apiRequest("/auth/logout-all", { method: "POST" }),
  recover: (payload) =>
    apiRequest("/auth/recover", { method: "POST", body: payload }),
  me: () => apiRequest("/auth/me"),
};

export const postsApi = {
  list: ({ cursor = "", limit = 5, sort = "latest", category = "", scope = "explore" } = {}) => {
    const params = new URLSearchParams();
    if (cursor) params.set("cursor", String(cursor));
    if (limit) params.set("limit", String(limit));
    if (sort) params.set("sort", sort);
    if (category) params.set("category", category);
    if (scope) params.set("scope", scope);
    return apiRequest(`/posts?${params.toString()}`);
  },
  getById: (postId) => apiRequest(`/posts/${encodeURIComponent(postId)}`),
  create: (payload) => apiRequest("/posts", { method: "POST", body: payload }),
  update: (postId, updates) =>
    apiRequest(`/posts/${encodeURIComponent(postId)}`, {
      method: "PATCH",
      body: updates,
    }),
  remove: (postId) =>
    apiRequest(`/posts/${encodeURIComponent(postId)}`, { method: "DELETE" }),
  vote: (postId, value) =>
    apiRequest(`/posts/${encodeURIComponent(postId)}/vote`, {
      method: "POST",
      body: { value },
    }),
};

export const commentsApi = {
  listByPost: (postId) =>
    apiRequest(`/posts/${encodeURIComponent(postId)}/comments`),
  create: ({ postId, parentId = null, content }) =>
    apiRequest(`/posts/${encodeURIComponent(postId)}/comments`, {
      method: "POST",
      body: { parentId, content },
    }),
  update: (commentId, content) =>
    apiRequest(`/comments/${encodeURIComponent(commentId)}`, {
      method: "PATCH",
      body: { content },
    }),
  remove: (commentId) =>
    apiRequest(`/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE",
    }),
};

export const usersApi = {
  getProfile: (username) =>
    apiRequest(`/users/${encodeURIComponent(username)}`),
  listPosts: ({ username, page = 1, limit = 5, sort = "latest" }) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sort,
    });
    return apiRequest(`/users/${encodeURIComponent(username)}/posts?${params}`);
  },
  suggested: (limit = 3) =>
    apiRequest(`/users/suggested?limit=${encodeURIComponent(limit)}`),
  follow: (username) =>
    apiRequest(`/users/${encodeURIComponent(username)}/follow`, {
      method: "POST",
    }),
  unfollow: (username) =>
    apiRequest(`/users/${encodeURIComponent(username)}/follow`, {
      method: "DELETE",
    }),
  block: (username) =>
    apiRequest(`/users/${encodeURIComponent(username)}/block`, {
      method: "POST",
    }),
  unblock: (username) =>
    apiRequest(`/users/${encodeURIComponent(username)}/block`, {
      method: "DELETE",
    }),
};

export const notificationsApi = {
  list: () => apiRequest("/notifications"),
  markRead: (id) =>
    apiRequest(`/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    }),
  markAllRead: () => apiRequest("/notifications/read-all", { method: "POST" }),
  acceptRequest: (requestId) =>
    apiRequest(`/follow-requests/${encodeURIComponent(requestId)}/accept`, {
      method: "POST",
    }),
  declineRequest: (requestId) =>
    apiRequest(`/follow-requests/${encodeURIComponent(requestId)}/decline`, {
      method: "POST",
    }),
};

export const searchApi = {
  query: ({ q = "", type = "opinions", category = "" }) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (type) params.set("type", type);
    if (category) params.set("category", category);
    return apiRequest(`/search?${params.toString()}`);
  },
};

export const blocksApi = {
  list: () => apiRequest("/blocks"),
};

export const reportsApi = {
  create: (payload) => apiRequest("/reports", { method: "POST", body: payload }),
};

export const categoriesApi = {
  list: () => apiRequest("/categories"),
};

export const settingsApi = {
  updateProfile: (payload) =>
    apiRequest("/settings/profile", { method: "PATCH", body: payload }),
  changePassword: (payload) =>
    apiRequest("/settings/account/password", { method: "PATCH", body: payload }),
  listSessions: () => apiRequest("/settings/sessions"),
  revokeSession: (sessionId) =>
    apiRequest(`/settings/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    }),
  revokeOtherSessions: () =>
    apiRequest("/settings/sessions/revoke-others", { method: "POST" }),
  deleteAccount: (password) =>
    apiRequest("/settings/account", {
      method: "DELETE",
      body: { password },
    }),
};
