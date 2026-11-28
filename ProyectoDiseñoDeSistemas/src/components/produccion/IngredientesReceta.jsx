import { useRef, useState } from 'react';
import { Autocomplete, Box, IconButton, MenuItem, Paper, TextField, Tooltip, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { MATERIAS_PRIMAS_INICIALES } from '../../pages/produccion/mockData';

const materiasPrimas = MATERIAS_PRIMAS_INICIALES.filter(item => item.estado === 'Activo');
const tipos = [...new Set(materiasPrimas.map(item => item.tipo))];

function CantidadIngrediente({ cantidad, nombre, onChange }) {
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState('');
  const inputRef = useRef(null);
  const valida = Number.isFinite(Number(borrador)) && Number(borrador) >= 0.01;
  const guardar = () => { if (valida) onChange(Number(borrador)); setEditando(false); };
  return editando ? <TextField variant="standard" type="number" size="small" autoFocus inputRef={inputRef}
    value={borrador} onChange={event => setBorrador(event.target.value)} onBlur={guardar}
    onKeyDown={event => {
      if (event.key === 'Enter') { event.preventDefault(); if (valida) guardar(); else inputRef.current?.reportValidity(); }
      if (event.key === 'Escape') { event.preventDefault(); setEditando(false); }
    }} slotProps={{ input: { disableUnderline: true }, htmlInput: { min: 0.01, step: 'any', required: true, 'aria-label': `Cantidad de ${nombre}` } }} />
    : <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.25 }}>
      <Typography variant="body2">{cantidad}</Typography>
      <Tooltip title="Editar cantidad"><IconButton aria-label={`Editar cantidad de ${nombre}`} onClick={() => { setBorrador(String(cantidad)); setEditando(true); }}>
        <EditOutlinedIcon sx={{ fontSize: 16 }} />
      </IconButton></Tooltip>
    </Box>;
}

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
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: items.length ? 1 : 0 }}>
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
        sx={{ width: { xs: '100%', sm: 400 }, maxWidth: '100%' }} />
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700, ml: 'auto', mr: { sm: 4 } }}>Materias primas ({items.length})</Typography>
    </Box>
    {items.length > 0 && <Box sx={{
      '--columnas-ingrediente': { xs: 'minmax(0, 1fr) 72px 64px 32px', sm: 'minmax(0, 1fr) 90px 120px 32px' },
      '&& .MuiInputBase-root': { minHeight: 32, borderRadius: 1 },
      '& .MuiInputBase-input': { py: 0.5, px: 1, fontSize: '0.8125rem', textAlign: 'center' },
      '&& .MuiIconButton-root': { minHeight: 32, minWidth: 32, p: 0.5, borderRadius: 1 },
    }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'var(--columnas-ingrediente)', gap: 0.5, px: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">Materia prima</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>Cantidad</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'right' }}>Unidad</Typography>
      </Box>
      <Box role="list" aria-label="Materias primas de la receta">{items.map(item => <Box key={item.materiaPrimaId} role="listitem" sx={{ display: 'grid', gridTemplateColumns: 'var(--columnas-ingrediente)', gap: 0.5, alignItems: 'center', px: 1, py: 0.5, minHeight: 40, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
        <Typography variant="body2" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{item.nombre}</Typography>
        <CantidadIngrediente cantidad={item.cantidad} nombre={item.nombre}
          onChange={cantidad => onChange(items.map(ingrediente => ingrediente.materiaPrimaId === item.materiaPrimaId ? { ...ingrediente, cantidad } : ingrediente))} />
        <Typography variant="body2" sx={{ textAlign: 'right', overflowWrap: 'anywhere' }}>{item.unidad}</Typography>
        <Tooltip title="Quitar materia prima"><IconButton color="error" aria-label={`Quitar ${item.nombre}`}
          onClick={() => onChange(items.filter(ingrediente => ingrediente.materiaPrimaId !== item.materiaPrimaId))}>
          <DeleteOutlineIcon fontSize="small" />
        </IconButton></Tooltip>
      </Box>)}</Box>
    </Box>}
  </Paper>;
}
