import { useState } from 'react';
import { Autocomplete, Box, Button, InputAdornment, MenuItem, Paper, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { PRODUCTOS_INICIALES, SUBTIPOS_PRODUCTO, TIPOS_PRODUCTO } from '../../pages/produccion/mockData';

export default function SelectorProductoProduccion({ recetas, value, onChange, cantidad, onCantidadChange, onAdd }) {
  const [tipo, setTipo] = useState('TODOS');
  const [subtipo, setSubtipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState(false);
  const clasificacion = receta => {
    const producto = PRODUCTOS_INICIALES.find(p => p.codigo === receta.codigoProducto || p.idProducto === receta.idProducto);
    return SUBTIPOS_PRODUCTO.find(s => s.idSubTipoProducto === producto?.idSubTipoProducto);
  };
  const delTipo = recetas.filter(r => tipo === 'TODOS' || clasificacion(r)?.idTipoDeProducto === tipo);
  const subtipos = SUBTIPOS_PRODUCTO.filter(s => delTipo.some(r => clasificacion(r)?.idSubTipoProducto === s.idSubTipoProducto));
  const disponibles = delTipo.filter(r => subtipo === 'TODOS' || clasificacion(r)?.idSubTipoProducto === subtipo);
  const filtrado = tipo !== 'TODOS' || subtipo !== 'TODOS';
  const limpiar = () => { onChange(null); setBusqueda(''); setAbierto(false); };

  return <Paper variant="outlined" sx={{ p: 1.5, mb: 2, borderRadius: '14px', minWidth: 0 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      <TextField select size="small" label="Tipo de producto" value={tipo} onChange={event => {
        setTipo(event.target.value); setSubtipo('TODOS'); limpiar();
      }} sx={{ width: { xs: '100%', sm: 170 } }}>
        <MenuItem value="TODOS">Todos los tipos</MenuItem>
        {TIPOS_PRODUCTO.filter(t => recetas.some(r => clasificacion(r)?.idTipoDeProducto === t.idTipoDeProducto)).map(t =>
          <MenuItem key={t.idTipoDeProducto} value={t.idTipoDeProducto}>{t.tipoProducto}</MenuItem>)}
      </TextField>
      <TextField select size="small" label="Subtipo" value={subtipo} onChange={event => {
        setSubtipo(event.target.value); limpiar();
      }} sx={{ width: { xs: '100%', sm: 170 } }}>
        <MenuItem value="TODOS">Todos los subtipos</MenuItem>
        {subtipos.map(s => <MenuItem key={s.idSubTipoProducto} value={s.idSubTipoProducto}>{s.subTipoProducto}</MenuItem>)}
      </TextField>
      <Autocomplete size="small" forcePopupIcon={false} options={disponibles} value={value} inputValue={value ? value.nombreProducto : busqueda}
        getOptionLabel={receta => receta.nombreProducto} isOptionEqualToValue={(a, b) => a.id === b.id}
        open={abierto} openOnFocus={filtrado} onOpen={() => { if (filtrado) setAbierto(true); }} onClose={() => setAbierto(false)}
        onInputChange={(_, texto, motivo) => {
          if (motivo === 'input' || motivo === 'clear') {
            onChange(null); setBusqueda(texto); setAbierto(Boolean(texto.trim()) || filtrado);
          }
        }}
        onChange={(_, receta) => { onChange(receta); setBusqueda(''); setAbierto(false); }}
        noOptionsText="No se encontraron productos con receta"
        renderInput={params => <TextField {...params} label="Buscar producto" placeholder="Escribí el nombre del producto" size="small" />}
        sx={{ flex: { sm: '1 1 220px' }, width: { xs: '100%', sm: 'auto' }, minWidth: 0 }} />
      <TextField size="small" label="Cantidad" type="number" value={cantidad} onChange={event => onCantidadChange(event.target.value)}
        slotProps={{ input: { endAdornment: <InputAdornment position="end" disableTypography sx={{ font: 'inherit', lineHeight: 'inherit', alignSelf: 'center', mt: 0 }}>kg</InputAdornment> }, htmlInput: { min: 0.01, step: 'any' } }}
        sx={{ width: { xs: 'calc(50% - 4px)', sm: 130 } }} />
      <Button variant="contained" startIcon={<AddIcon />} onClick={() => { onAdd(); limpiar(); }}
        disabled={!value || !Number.isFinite(Number(cantidad)) || Number(cantidad) <= 0}
        sx={{ width: { xs: 'calc(50% - 4px)', sm: 'auto' }, whiteSpace: 'nowrap' }}>Agregar</Button>
    </Box>
  </Paper>;
}
