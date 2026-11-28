import { useState } from 'react';
import { Autocomplete, Box, Button, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';

export default function MaquinasAsignadasList({ maquinas, value, onChange }) {
  const [seleccionada, setSeleccionada] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState(false);
  const disponibles = maquinas.filter(maquina => !value.includes(maquina.idMaquinaria));
  const agregadas = value.map(id => maquinas.find(maquina => maquina.idMaquinaria === id)).filter(Boolean);
  const agregar = () => {
    if (!seleccionada || value.includes(seleccionada.idMaquinaria)) return;
    onChange([...value, seleccionada.idMaquinaria]);
    setSeleccionada(null); setBusqueda(''); setAbierto(false);
  };
  return <Box sx={{ display: 'grid', gap: 1.5, minWidth: 0 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      <Autocomplete size="small" forcePopupIcon={false} options={disponibles} value={seleccionada}
        inputValue={seleccionada ? `${seleccionada.codigo} · ${seleccionada.descripcion}` : busqueda}
        getOptionLabel={maquina => `${maquina.codigo} · ${maquina.descripcion}`}
        isOptionEqualToValue={(a, b) => a.idMaquinaria === b.idMaquinaria}
        open={abierto} onClose={() => setAbierto(false)}
        onInputChange={(_, texto, motivo) => {
          if (motivo === 'input' || motivo === 'clear') {
            setSeleccionada(null); setBusqueda(texto); setAbierto(Boolean(texto.trim()));
          }
        }}
        onChange={(_, maquina) => { setSeleccionada(maquina); setBusqueda(''); setAbierto(false); }}
        noOptionsText="No se encontraron máquinas disponibles"
        renderInput={params => <TextField {...params} size="small" label="Buscar máquina" placeholder="Escribí el código o nombre de la máquina" />}
        sx={{ flex: '1 1 240px', minWidth: 0 }} />
      <Button variant="contained" startIcon={<AddIcon />} onClick={agregar} disabled={!seleccionada}>Agregar máquina</Button>
    </Box>
    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700 }}>Máquinas asignadas ({agregadas.length})</Typography>
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '14px' }}>
      <Table size="small" aria-label="Máquinas asignadas">
        <TableHead><TableRow>
          <TableCell sx={{ fontWeight: 700 }}>Máquina</TableCell>
          <TableCell align="right" sx={{ fontWeight: 700, width: 80 }}>Acción</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {agregadas.length ? agregadas.map(maquina => <TableRow key={maquina.idMaquinaria}>
            <TableCell><Typography variant="body2"><Box component="span" sx={{ fontWeight: 700 }}>{maquina.codigo}</Box> · {maquina.descripcion}</Typography></TableCell>
            <TableCell align="right"><Tooltip title="Quitar máquina"><IconButton color="error" aria-label={`Quitar ${maquina.codigo}`}
              onClick={() => onChange(value.filter(id => id !== maquina.idMaquinaria))}><DeleteOutlineIcon fontSize="small" /></IconButton></Tooltip></TableCell>
          </TableRow>) : <TableRow><TableCell colSpan={2} sx={{ py: 2, color: 'text.secondary' }}>Todavía no hay máquinas agregadas.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </TableContainer>
  </Box>;
}
