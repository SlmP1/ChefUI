import './RecipeCard.css';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CategoryIcon from '@mui/icons-material/Category';

export default function RecipeCard({ recipe, loading }) {
  if (loading) {
    return (
      <div className="recipe-card skeleton">
        <div className="skeleton-image" />
        <div className="card-content">
          <div className="skeleton-text large" />
          <div className="skeleton-text medium" />
          <div className="skeleton-text small" />
          <div style={{ marginTop: '2rem' }}>
            <div className="skeleton-text medium" />
            <div className="skeleton-text" style={{ width: '80%' }} />
            <div className="skeleton-text" style={{ width: '65%' }} />
            <div className="skeleton-text" style={{ width: '75%' }} />
          </div>
          <div style={{ marginTop: '2rem' }}>
            <div className="skeleton-text medium" />
            <div className="skeleton-text" style={{ width: '100%' }} />
            <div className="skeleton-text" style={{ width: '90%' }} />
            <div className="skeleton-text" style={{ width: '95%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!recipe) return null;

  const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

  return (
    <div className="recipe-card">
      <div className="recipe-image-container">
        <img
          src={recipe.image || `https://source.unsplash.com/800x400/?${encodeURIComponent(recipe.name)},food`}
          alt={recipe.name}
          className="recipe-image"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&h=400&fit=crop';
          }}
        />
        {totalTime > 0 && (
          <span className="time-badge">
            <AccessTimeIcon sx={{ fontSize: 18, mr: 0.5, verticalAlign: 'middle' }} />
            {totalTime} min
          </span>
        )}
      </div>

      <div className="card-content">
        <h1 className="card-title">{recipe.name}</h1>

        {recipe.description && (
          <p className="description">{recipe.description}</p>
        )}

        <div className="meta-chips">
          {recipe.servings && (
            <span className="meta-chip">
              <RestaurantIcon sx={{ fontSize: 16 }} />
              {recipe.servings} servings
            </span>
          )}
          {recipe.difficulty && (
            <span className="meta-chip">
              <LocalFireDepartmentIcon sx={{ fontSize: 16 }} />
              {recipe.difficulty}
            </span>
          )}
          {recipe.category && (
            <span className="meta-chip">
              <CategoryIcon sx={{ fontSize: 16 }} />
              {recipe.category}
            </span>
          )}
        </div>

        <h2 className="section-title">Ingredients</h2>
        <ul className="ingredients-list">
          {recipe.ingredients?.map((ing, index) => (
            <li key={ing.id || index}>
              <span className="ingredient-quantity">{ing.quantity} {ing.unit}</span>
              <span className="ingredient-name">{ing.name}</span>
            </li>
          ))}
        </ul>

        <h2 className="section-title">Instructions</h2>
        <ol className="steps-list">
          {recipe.steps?.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}