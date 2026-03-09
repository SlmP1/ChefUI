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

import { getSavedRecipes, deleteRecipeByExternalId } from '../services/api';

export default function SavedRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteInProgress, setDeleteInProgress] = useState(new Set());

  const loadRecipes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSavedRecipes({ limit: 30, sort: 'newest' });
      setRecipes(data || []);
    } catch (err) {
      setError(err.message || 'Cannot load saved recipes right now');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecipes();
  }, []);

  const handleDelete = async (recipe) => {
    const { externalId, name } = recipe;

    if (!window.confirm(`Delete "${name || 'this recipe'}"?`)) return;

    try {
      setDeleteInProgress((prev) => new Set([...prev, externalId]));
      
      await deleteRecipeByExternalId(externalId);

      // optimistic remove
      setRecipes((current) => current.filter((r) => r.externalId !== externalId));
    } catch (err) {
      alert(`Could not delete recipe: ${err.message}`);
      console.error(err);
    } finally {
      setDeleteInProgress((prev) => {
        const next = new Set(prev);
        next.delete(externalId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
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
        <Button variant="outlined" onClick={loadRecipes}>
          Try again
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 5 }}>
      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        sx={{ fontWeight: 600, mb: 4, textAlign: { xs: 'center', md: 'left' } }}
      >
        Saved Recipes
      </Typography>

      {recipes.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No saved recipes yet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Generate some delicious ideas and save your favorites!
          </Typography>
          <Button variant="contained" color="primary" href="/" size="large">
            Go to Generator
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {recipes.map((recipe) => {
            const isDeleting = deleteInProgress.has(recipe.externalId);
            const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={recipe._id || recipe.externalId}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.22s ease',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.14)',
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="180"
                    image={`https://source.unsplash.com/featured/400x225/?${encodeURIComponent(
                      recipe.category || 'food,cooking'
                    )},${encodeURIComponent(recipe.name.split(' ')[0])}`}
                    alt={recipe.name}
                    sx={{ objectFit: 'cover' }}
                  />

                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    <Typography variant="h6" component="div" gutterBottom noWrap>
                      {recipe.name}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, minHeight: 48 }}>
                      {recipe.description?.substring(0, 85) || 'No description available'}...
                    </Typography>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                      <Chip label={`${totalTime} min`} size="small" color="primary" variant="outlined" />
                      <Chip label={recipe.category || '—'} size="small" variant="outlined" />
                      <Chip label={recipe.difficulty || '—'} size="small" variant="outlined" />
                      {recipe.isVegetarian && <Chip label="Vegetarian" size="small" color="success" />}
                    </Box>
                  </CardContent>

                  <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
                    <IconButton
                      color="error"
                      aria-label="delete recipe"
                      onClick={() => handleDelete(recipe)}
                      disabled={isDeleting}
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