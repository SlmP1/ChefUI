const BASE = 'https://chefbackend-5qv3.onrender.com/recipe';

export const getIngredients = () => 
  fetch(`${BASE}/ingredients`)
    .then(r => r.json())
    .then(data => data.map(item => item.name)); // Extract just the names as array of strings

export const generateRecipe = (ingredients) => 
  fetch(`${BASE}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients }) // ["Egg", "Salt", ...]
  }).then(r => r.json());