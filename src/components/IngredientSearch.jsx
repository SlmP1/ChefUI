import { useState, useEffect } from 'react';
import {
  Autocomplete,
  TextField,
  Button,
  Box,
  CircularProgress,
  Typography,
} from '@mui/material';
import IngredientTag from './IngredientTag';
import { getIngredients, generateRecipe } from '../services/api';
import './IngredientSearch.css'; 

export default function IngredientSearch({ onRecipeGenerated }) {
  const [allIngredients, setAllIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipeLoading, setRecipeLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getIngredients()
      .then((names) => {
        setAllIngredients(names);
      })
      .catch((error) => console.error('Error fetching ingredients:', error))
      .finally(() => setLoading(false));
  }, []);

  const handleAddIngredient = (event, newValue) => {
    if (newValue && !selectedIngredients.includes(newValue)) {
      setSelectedIngredients([...selectedIngredients, newValue]);
    }
    setInputValue('');
  };

  const handleRemoveIngredient = (ingredient) => {
    setSelectedIngredients(selectedIngredients.filter((i) => i !== ingredient));
  };

  const handleGenerate = () => {
    if (selectedIngredients.length === 0) return;
    setRecipeLoading(true);
    generateRecipe(selectedIngredients)
      .then((recipe) => {
        onRecipeGenerated(recipe);
      })
      .catch((error) => console.error('Error generating recipe:', error))
      .finally(() => setRecipeLoading(false));
  };

  const filteredOptions = allIngredients.filter(
    (option) =>
      option.toLowerCase().includes(inputValue.toLowerCase()) &&
      !selectedIngredients.includes(option)
  );

  return (
    <Box className="ingredient-section">
      <Typography variant="h4" component="h2" gutterBottom>
        What’s in your kitchen?
      </Typography>

      {loading ? (
        <CircularProgress size={60} thickness={4} />
      ) : (
        <>
          <Autocomplete
            freeSolo
            options={filteredOptions}
            inputValue={inputValue}
            onInputChange={(e, newInput) => setInputValue(newInput)}
            onChange={handleAddIngredient}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Add ingredients (e.g. eggs, tomato, cheese)"
                variant="outlined"
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    backgroundColor: 'white',
                  },
                }}
              />
            )}
          />

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 1,
              mt: 2,
              mb: 3,
            }}
          >
            {selectedIngredients.map((ingredient) => (
              <IngredientTag
                key={ingredient}
                label={ingredient}
                onRemove={() => handleRemoveIngredient(ingredient)}
              />
            ))}
          </Box>

          <Button
            variant="contained"
            className="generate-btn"
            onClick={handleGenerate}
            disabled={recipeLoading || selectedIngredients.length === 0}
            fullWidth
            sx={{ maxWidth: 400 }}
          >
            {recipeLoading ? (
              <CircularProgress size={26} color="inherit" />
            ) : (
              'Generate Recipe 🍳'
            )}
          </Button>
        </>
      )}
    </Box>
  );
}