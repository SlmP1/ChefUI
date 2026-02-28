import { useState } from 'react';
import IngredientSearch from '../components/IngredientSearch';
import RecipeCard from '../components/RecipeCard';

export default function HomePage() {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRecipeGenerated = (newRecipe) => {
    setRecipe(newRecipe);
    setLoading(false); // Not needed since IngredientSearch handles its own loading, but optional
  };

  return (
    <div>
      <IngredientSearch onRecipeGenerated={handleRecipeGenerated} />
      <RecipeCard recipe={recipe} loading={loading} />
    </div>
  );
}