import { Chip } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export default function IngredientTag({ label, onRemove }) {
  return (
    <Chip
      label={label}
      onDelete={onRemove}
      deleteIcon={<CloseIcon />}
      variant="outlined"
      sx={{ margin: '0.25rem' }}
    />
  );
}