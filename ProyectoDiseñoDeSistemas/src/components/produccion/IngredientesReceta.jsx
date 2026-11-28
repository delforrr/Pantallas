import { useState } from 'react';
import { Autocomplete, Box, IconButton, InputAdornment, MenuItem, Paper, TextField, Tooltip, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { MATERIAS_PRIMAS_INICIALES } from '../../pages/produccion/mockData';

const materiasPrimas = MATERIAS_PRIMAS_INICIALES.filter(item => item.estado === 'Activo');
const tipos = [...new Set(materiasPrimas.map(item => item.tipo))];

export default function IngredientesReceta({ items, onChange }) {
  const [tipo, setTipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState(false);
  const filtrado = tipo !== 'TODOS';
  const disponibles = materiasPrimas.filter(item => !filtrado || item.tipo === tipo);
  const agregar = materiaPrima => {
    if (!materiaPrima) return;
    const existente = items.some(item => item.materiaPrimaId === materiaPrima.codigo);
    onChange(existente
      ? items.map(item => item.materiaPrimaId === materiaPrima.codigo ? { ...item, cantidad: Number(item.cantidad) + 1 } : item)
      : [...items, { materiaPrimaId: materiaPrima.codigo, idMateriaPrima: materiaPrima.idMateriaPrima, nombre: materiaPrima.nombre, cantidad: 1, unidad: materiaPrima.unidad }]);
    setBusqueda(''); setAbierto(false);
  };

  return <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '14px', minWidth: 0 }}>
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
      <TextField select label="Tipo de materia prima" size="small" value={tipo} onChange={event => {
        setTipo(event.target.value); setBusqueda(''); setAbierto(false);
      }} sx={{ width: { xs: '100%', sm: 170 } }}>
        <MenuItem value="TODOS">Todos los tipos</MenuItem>
        {tipos.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}
      </TextField>
      <Autocomplete forcePopupIcon={false} options={disponibles} value={null} inputValue={busqueda}
        getOptionLabel={item => item.nombre} open={abierto} openOnFocus={filtrado}
        onOpen={() => { if (filtrado) setAbierto(true); }} onClose={() => setAbierto(false)}
        onInputChange={(_, texto, motivo) => {
          setBusqueda(motivo === 'input' ? texto : '');
          setAbierto(['input', 'clear'].includes(motivo) && (Boolean(texto.trim()) || filtrado));
        }}
        onChange={(_, item) => agregar(item)} noOptionsText="No se encontraron coincidencias"
        renderInput={params => <TextField {...params} label="Buscar materia prima" placeholder="Escribí el nombre de la materia prima" size="small" />}
        sx={{ flex: '1 1 220px', minWidth: 0 }} />
    </Box>
    <Typography component="h2" variant="subtitle2" sx={{ mb: 1 }}>Materias primas ({items.length})</Typography>
    {items.length === 0 && <Typography variant="body2" color="text.secondary">Seleccioná materias primas para agregarlas a la receta.</Typography>}
    <Box role="list" aria-label="Materias primas de la receta">
      {items.map(item => <Box key={item.materiaPrimaId} role="listitem" sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.75, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
        <Typography variant="body2" sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{item.nombre}</Typography>
        <TextField size="small" type="number" value={item.cantidad} required
          onChange={event => onChange(items.map(ingrediente => ingrediente.materiaPrimaId === item.materiaPrimaId
            ? { ...ingrediente, cantidad: event.target.value === '' ? '' : Number(event.target.value) } : ingrediente))}
          slotProps={{ htmlInput: { min: 0.01, step: 'any', 'aria-label': `Cantidad de ${item.nombre}` }, input: { endAdornment: <InputAdornment position="end">{item.unidad}</InputAdornment> } }}
          sx={{ width: 125, flexShrink: 0 }} />
        <Tooltip title="Quitar materia prima"><IconButton size="small" color="error" aria-label={`Quitar ${item.nombre}`}
          onClick={() => onChange(items.filter(ingrediente => ingrediente.materiaPrimaId !== item.materiaPrimaId))}>
          <DeleteIcon fontSize="small" />
        </IconButton></Tooltip>
      </Box>)}
    </Box>
  </Paper>;
}
