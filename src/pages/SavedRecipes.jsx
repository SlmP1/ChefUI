// src/pages/SavedRecipes.jsx
import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Box,
  Button,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { red } from '@mui/material/colors';
import { useAuth } from '../context/AuthContext';
import { getSavedRecipes, deleteRecipeByExternalId } from '../services/api';

export default function SavedRecipes() {
  const { user } = useAuth(); // optional — can show "Welcome back, {user?.name}"

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(new Set());

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSavedRecipes({ limit: 20, sort: 'newest' });
      setRecipes(data || []);
    } catch (err) {
      setError(err.message || 'Could not load your saved recipes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleDelete = async (recipe) => {
    const { externalId, name } = recipe;

    if (!window.confirm(`Delete "${name || 'this recipe'}"? This cannot be undone.`)) {
      return;
    }

    try {
      setDeleting((prev) => new Set([...prev, externalId]));

      await deleteRecipeByExternalId(externalId);

      // Optimistic UI update
      setRecipes((prev) => prev.filter((r) => r.externalId !== externalId));
    } catch (err) {
      alert(`Could not delete recipe: ${err.message}`);
    } finally {
      setDeleting((prev) => {
        const next = new Set(prev);
        next.delete(externalId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
        <CircularProgress size={64} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button variant="outlined" color="primary" onClick={fetchRecipes}>
          Try Again
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 5 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 700, color: '#1e293b' }}
        >
          Your Saved Recipes
        </Typography>

        {user && (
          <Typography variant="subtitle1" color="text.secondary">
            Welcome back, {user.name || user.email?.split('@')[0]}
          </Typography>
        )}
      </Box>

      {recipes.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            You don't have any saved recipes yet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Generate some delicious ideas on the home page and save your favorites!
          </Typography>
          <Button
            variant="contained"
            href="/"
            size="large"
            sx={{
              bgcolor: '#ea580c',
              '&:hover': { bgcolor: '#c2410c' },
              px: 5,
              py: 1.5,
            }}
          >
            Go to Generator
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {recipes.map((recipe) => {
            const isDeleting = deleting.has(recipe.externalId);
            const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={recipe._id || recipe.externalId}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="180"
                    image={`https://source.unsplash.com/featured/400x225/?${encodeURIComponent(
                      recipe.category || 'food'
                    )},${encodeURIComponent(recipe.name.split(' ')[0])}`}
                    alt={recipe.name}
                    sx={{ objectFit: 'cover' }}
                  />

                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    <Typography variant="h6" component="div" gutterBottom noWrap sx={{ fontWeight: 600 }}>
                      {recipe.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1.5, minHeight: 48 }}
                    >
                      {recipe.description?.substring(0, 85) || 'No description'}...
                    </Typography>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Chip label={`${totalTime} min`} size="small" color="primary" variant="outlined" />
                      <Chip label={recipe.category || '—'} size="small" variant="outlined" />
                      <Chip label={recipe.difficulty || '—'} size="small" variant="outlined" />
                      {recipe.isVegetarian && <Chip label="Vegetarian" size="small" color="success" />}
                    </Box>
                  </CardContent>

                  <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(recipe)}
                      disabled={isDeleting}
                      aria-label="delete recipe"
                      sx={{
                        '&:hover': { bgcolor: red[50] },
                      }}
                    >
                      {isDeleting ? (
                        <CircularProgress size={20} color="error" />
                      ) : (
                        <DeleteForeverIcon />
                      )}
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}