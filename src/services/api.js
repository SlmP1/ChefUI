// src/services/api.js

const BASE = 'https://chefbackend-5qv3.onrender.com/recipe';

// ──────────────────────────────────────────────
// Ingredients (for autocomplete / tag suggestions)
// ──────────────────────────────────────────────
export const getIngredients = async () => {
  try {
    const response = await fetch(`${BASE}/ingredients`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ingredients: ${response.status}`);
    }
    const data = await response.json();
    // Backend returns array of objects → extract names
    return data.map(item => item.name);
  } catch (error) {
    console.error('Error fetching ingredients:', error);
    throw error;
  }
};

// ──────────────────────────────────────────────
// Generate new recipe from ingredients
// ──────────────────────────────────────────────
export const generateRecipe = async (ingredients) => {
  try {
    const response = await fetch(`${BASE}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ingredients }), // ["Egg", "Salt", "Butter"]
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to generate recipe: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error generating recipe:', error);
    throw error;
  }
};

// ──────────────────────────────────────────────
// Get all saved recipes (with optional query params)
// ──────────────────────────────────────────────
export const getSavedRecipes = async (options = {}) => {
  const {
    limit = 20,
    sort = 'newest', // 'newest' | 'oldest'
  } = options;

  try {
    const params = new URLSearchParams({
      limit: limit.toString(),
      sort,
    }).toString();

    const response = await fetch(`${BASE}/recipes?${params}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to fetch saved recipes');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching saved recipes:', error);
    throw error;
  }
};

// ──────────────────────────────────────────────
// Delete a saved recipe by externalId
// ──────────────────────────────────────────────
export const deleteRecipeByExternalId = async (externalId) => {
  if (!externalId) {
    throw new Error('externalId is required');
  }

  try {
    const response = await fetch(`${BASE}/recipes/${externalId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to delete recipe: ${response.status}`);
    }

    return await response.json(); // { message, deletedCount, externalId }
  } catch (error) {
    console.error('Error deleting recipe:', error);
    throw error;
  }
};