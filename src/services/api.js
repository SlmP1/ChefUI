// src/services/api.js

const BASE = 'https://chefbackend-5qv3.onrender.com';

// Helper to get auth header
const getAuthHeader = () => {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ──────────────────────────────────────────────
// Auth endpoints
// ──────────────────────────────────────────────
export const registerUser = async (email, password, name) => {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // for httpOnly cookie
    body: JSON.stringify({ email, password, name }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Registration failed');
  }
  return res.json();
};

export const loginUser = async (email, password) => {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Login failed');
  }
  return res.json();
};

export const logoutUser = async () => {
  const res = await fetch(`${BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  localStorage.removeItem('accessToken');
  return res.ok ? res.json() : Promise.reject('Logout failed');
};

export const refreshAccessToken = async () => {
  const res = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!res.ok) throw new Error('Refresh failed');
  return res.json();
};

// ──────────────────────────────────────────────
// Ingredients & Recipe endpoints (protected)
// ──────────────────────────────────────────────
export const getIngredients = async () => {
  const res = await fetch(`${BASE}/recipe/ingredients`, {
    headers: getAuthHeader(),
  });
  if (!res.ok) throw new Error('Failed to fetch ingredients');
  const data = await res.json();
  return data.map(item => item.name);
};

export const generateRecipe = async (ingredients) => {
  const res = await fetch(`${BASE}/recipe/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify({ ingredients }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to generate recipe');
  }
  return res.json();
};

export const getSavedRecipes = async (options = {}) => {
  const { limit = 20, sort = 'newest' } = options;
  const params = new URLSearchParams({ limit, sort }).toString();

  const res = await fetch(`${BASE}/recipe/recipes?${params}`, {
    headers: getAuthHeader(),
  });

  if (!res.ok) throw new Error('Failed to fetch saved recipes');
  return res.json();
};

export const deleteRecipeByExternalId = async (externalId) => {
  const res = await fetch(`${BASE}/recipe/recipes/${externalId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Delete failed');
  }
  return res.json();
};

export default {
  getIngredients,
  generateRecipe,
  getSavedRecipes,
  deleteRecipeByExternalId,
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
};