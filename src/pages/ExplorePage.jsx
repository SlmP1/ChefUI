import { Typography, Grid, Card, CardContent, Skeleton } from '@mui/material';
import { useState, useEffect } from 'react';
// import { getPopularRecipes } from '../services/api'; // If you add this endpoint

export default function ExplorePage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If backend has /explore or /popular, fetch here
    // getPopularRecipes().then(data => setRecipes(data)).finally(() => setLoading(false));
    // For MVP, simulate or leave empty
    setTimeout(() => {
      setRecipes([{ title: 'Placeholder Recipe 1' }, { title: 'Placeholder Recipe 2' }]); // Mock
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto' }}>
      <Typography variant="h4" gutterBottom>Explore Recipes</Typography>
      <Grid container spacing={3}>
        {loading ? (
          [...Array(6)].map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          ))
        ) : (
          recipes.map((recipe, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{recipe.title}</Typography>
                  {/* Add more details if fetched */}
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
    </div>
  );
}