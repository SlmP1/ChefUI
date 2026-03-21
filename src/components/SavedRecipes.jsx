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
  Modal,
  Backdrop,
  Fade,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import CloseIcon from '@mui/icons-material/Close';
import { red } from '@mui/material/colors';

import { getSavedRecipes, deleteRecipeByExternalId } from '../services/api';
import RecipeCard from './RecipeCard';

export default function SavedRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteInProgress, setDeleteInProgress] = useState(new Set());
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const handleOpenModal = (recipe) => setSelectedRecipe(recipe);
  const handleCloseModal = () => setSelectedRecipe(null);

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
                  onClick={() => handleOpenModal(recipe)}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer',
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
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(recipe);
                      }}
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

      {/* Recipe Detail Modal */}
      <Modal
        open={Boolean(selectedRecipe)}
        onClose={handleCloseModal}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 300,
            sx: { backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)' },
          },
        }}
      >
        <Fade in={Boolean(selectedRecipe)}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '95%',
              maxWidth: 800,
              maxHeight: '90vh',
              overflow: 'auto',
              borderRadius: 3,
              outline: 'none',
              '&::-webkit-scrollbar': {
                width: 8,
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: 'rgba(230, 126, 34, 0.5)',
                borderRadius: 4,
              },
            }}
          >
            <IconButton
              onClick={handleCloseModal}
              sx={{
                position: 'fixed',
                top: 20,
                right: 20,
                zIndex: 1000,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                '&:hover': {
                  backgroundColor: '#fff',
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <CloseIcon />
            </IconButton>
            <RecipeCard recipe={selectedRecipe} />
          </Box>
        </Fade>
      </Modal>
    </Container>
  );
}