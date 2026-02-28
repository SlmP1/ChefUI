import { Card, CardContent, Typography, List, ListItem, Chip, Skeleton, Box } from '@mui/material';

export default function RecipeCard({ recipe, loading }) {
  if (loading) {
    return (
      <Card sx={{ maxWidth: 600, margin: '2rem auto' }}>
        <Skeleton variant="rectangular" height={200} />
        <CardContent>
          <Skeleton width="60%" height={40} />
          <Skeleton width="40%" height={30} />
          <Skeleton height={200} />
        </CardContent>
      </Card>
    );
  }

  if (!recipe) return null;

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <Card sx={{ maxWidth: 600, margin: '2rem auto' }}>
      <Box sx={{ position: 'relative' }}>
        <img 
          src="https://via.placeholder.com/600x200?text=Recipe+Image" 
          alt={recipe.name} 
          style={{ width: '100%', height: '200px', objectFit: 'cover' }} 
        />
        <Chip label={`${totalTime} min`} color="warning" sx={{ position: 'absolute', top: 10, right: 10 }} />
      </Box>
      <CardContent>
        <Typography variant="h5" gutterBottom>{recipe.name}</Typography>
        <Typography variant="body1" gutterBottom>{recipe.description}</Typography>
        <Typography variant="subtitle2" color="textSecondary" gutterBottom>
          Servings: {recipe.servings} | Difficulty: {recipe.difficulty} | Category: {recipe.category}
        </Typography>
        <Typography variant="subtitle1" gutterBottom>Ingredients</Typography>
        <List>
          {recipe.ingredients.map((ing) => (
            <ListItem key={ing.id} disablePadding>
              - {ing.quantity} {ing.unit} {ing.name}
            </ListItem>
          ))}
        </List>
        <Typography variant="subtitle1" gutterBottom>Instructions</Typography>
        <ol>
          {recipe.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}