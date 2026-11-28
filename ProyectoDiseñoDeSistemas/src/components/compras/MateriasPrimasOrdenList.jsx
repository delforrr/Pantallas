import { useRef, useState } from 'react';
import { Box, IconButton, Paper, TextField, Tooltip, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { itemTotal, money } from '../../pages/compras/logic';

function ValorEditable({ value, label, precio = false, iniciarEdicion, onChange, min, max }) {
  const [editando, setEditando] = useState(iniciarEdicion);
  const [borrador, setBorrador] = useState(String(value ?? ''));
  const inputRef = useRef(null);
  const minimo = min ?? (precio ? 0.01 : 0.001);
  const valido = Number.isFinite(Number(borrador)) && Number(borrador) >= minimo && (max === undefined || Number(borrador) <= max);
  const guardar = () => { if (valido) onChange(Number(borrador)); setEditando(false); };
  return editando ? <TextField variant="standard" type="number" size="small" fullWidth autoFocus inputRef={inputRef}
    value={borrador} onChange={event => setBorrador(event.target.value)} onBlur={guardar}
    onFocus={event => event.target.select()}
    onKeyDown={event => {
      if (event.key === 'Enter') { event.preventDefault(); if (valido) guardar(); else inputRef.current?.reportValidity(); }
      if (event.key === 'Escape') { event.preventDefault(); setEditando(false); }
    }} slotProps={{ input: { disableUnderline: true }, htmlInput: { min: minimo, max, step: precio ? 0.01 : 'any', required: true, 'aria-label': label } }} />
    : <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: precio ? 'flex-end' : 'center', gap: 0.25 }}>
      <Typography variant="body2">{precio ? money(value) : value ?? '—'}</Typography>
      <Tooltip title={label}><IconButton aria-label={label} onClick={() => { setBorrador(String(value ?? '')); setEditando(true); }}><EditOutlinedIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
    </Box>;
}

const estilosGrilla = columnas => ({
  '--columnas-compra': columnas,
  '&& .MuiInputBase-root': { minHeight: 32, borderRadius: 1 },
  '& .MuiInputBase-input': { py: 0.5, px: 1, fontSize: '0.8125rem', textAlign: 'center' },
  '&& .MuiIconButton-root': { minHeight: 32, minWidth: 32, p: 0.5, borderRadius: 1 },
});

export default function MateriasPrimasOrdenList({ items, onChange, children, modo = 'orden' }) {
  const recepcion = modo === 'recepcion';
  const cambiar = (index, campo, valor) => onChange(items.map((item, i) => {
    if (i !== index) return item;
    const actualizado = { ...item, [campo]: valor };
    return recepcion ? actualizado : { ...actualizado, subtotal: itemTotal([actualizado]) };
  }));
  return <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '14px', minWidth: 0 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: items.length ? 1 : 0 }}>
      {children}
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700, ml: 'auto', mr: { sm: 4 } }}>Materias primas ({items.length})</Typography>
    </Box>
    {items.length > 0 && <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ minWidth: recepcion ? 420 : 620, ...estilosGrilla(recepcion ? 'minmax(180px, 1fr) 140px 32px' : 'minmax(180px, 1fr) 90px 75px 140px 120px 32px') }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'var(--columnas-compra)', gap: 0.5, px: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          {(recepcion ? ['Materia prima', 'Cantidad'] : ['Materia prima', 'Cantidad', 'Unidad', 'Precio unitario', 'Importe']).map((label, index) => <Typography key={label} variant="caption" color="text.secondary" sx={{ textAlign: index === 0 ? 'left' : index === 1 ? 'center' : 'right' }}>{label}</Typography>)}
        </Box>
        <Box role="list" aria-label="Materias primas de la orden">{items.map((item, index) => <Box key={item.id ?? `${item.materiaPrima}-${index}`} role="listitem" sx={{ display: 'grid', gridTemplateColumns: 'var(--columnas-compra)', gap: 0.5, alignItems: 'center', px: 1, py: 0.5, minHeight: 40, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
          <Typography variant="body2" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{item.materiaPrima}</Typography>
          {recepcion ? <>
            <ValorEditable value={item.cantidadRecibida} label={`Editar cantidad a recibir de ${item.materiaPrima}`} min={0} max={item.pendiente} onChange={valor => cambiar(index, 'cantidadRecibida', valor)} />
          </> : <>
            <ValorEditable value={item.cantidad} label={`Editar cantidad de ${item.materiaPrima}`} iniciarEdicion={!item.cantidad} onChange={valor => cambiar(index, 'cantidad', valor)} />
            <Typography variant="body2" sx={{ textAlign: 'right', overflowWrap: 'anywhere' }}>{item.unidad}</Typography>
            <ValorEditable value={item.precioUnitario} label={`Editar precio de ${item.materiaPrima}`} precio onChange={valor => cambiar(index, 'precioUnitario', valor)} />
            <Typography variant="body2" sx={{ textAlign: 'right', fontWeight: 700 }}>{money(itemTotal([item]))}</Typography>
          </>}
          <Tooltip title="Quitar materia prima"><IconButton color="error" aria-label={`Quitar ${item.materiaPrima}`} onClick={() => onChange(items.filter((_, i) => i !== index))}><DeleteOutlineIcon fontSize="small" /></IconButton></Tooltip>
        </Box>)}</Box>
      </Box>
    </Box>}
    {!recepcion && items.length > 0 && <Typography variant="body2" sx={{ textAlign: 'right', fontWeight: 700, mt: 1 }}>Total: {money(itemTotal(items))}</Typography>}
  </Paper>;
}
