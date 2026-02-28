import { useState, useEffect } from 'react';
import { Autocomplete, TextField, Button, Box, CircularProgress } from '@mui/material';
import IngredientTag from './IngredientTag';
import { getIngredients, generateRecipe } from '../services/api';

export default function IngredientSearch({ onRecipeGenerated }) {
  const [allIngredients, setAllIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipeLoading, setRecipeLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getIngredients()
      .then(names => {
        setAllIngredients(names); // Array of strings like ["Chicken", "Egg", ...]
      })
      .catch(error => console.error('Error fetching ingredients:', error))
      .finally(() => setLoading(false));
  }, []);

  const handleAddIngredient = (event, newValue) => {
    if (newValue && !selectedIngredients.includes(newValue)) {
      setSelectedIngredients([...selectedIngredients, newValue]);
    }
    setInputValue('');
  };

  const handleRemoveIngredient = (ingredient) => {
    setSelectedIngredients(selectedIngredients.filter(i => i !== ingredient));
  };

  const handleGenerate = () => {
    if (selectedIngredients.length === 0) return;
    setRecipeLoading(true);
    generateRecipe(selectedIngredients)
      .then(recipe => {
        onRecipeGenerated(recipe);
      })
      .catch(error => console.error('Error generating recipe:', error))
      .finally(() => setRecipeLoading(false));
  };

  const filteredOptions = allIngredients.filter(
    option => option.toLowerCase().includes(inputValue.toLowerCase()) && !selectedIngredients.includes(option)
  );

  return (
    <Box sx={{ maxWidth: 600, margin: '2rem auto', textAlign: 'center' }}>
      {loading ? (
        <CircularProgress />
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
                label="Enter ingredients (e.g., eggs, tomato, cheese)"
                variant="outlined"
                fullWidth
              />
            )}
          />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', mt: 1 }}>
            {selectedIngredients.map(ingredient => (
              <IngredientTag
                key={ingredient}
                label={ingredient}
                onRemove={() => handleRemoveIngredient(ingredient)}
              />
            ))}
          </Box>
          <Button
            variant="contained"
            onClick={handleGenerate}
            disabled={recipeLoading || selectedIngredients.length === 0}
            sx={{ mt: 2, backgroundColor: '#ff6f00' }}
          >
            {recipeLoading ? <CircularProgress size={24} color="inherit" /> : 'Generate Recipe'}
          </Button>
        </>
      )}
    </Box>
  );
}