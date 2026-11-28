import { useState } from 'react';
import { Autocomplete, Box, MenuItem, TextField } from '@mui/material';
import { PRODUCTOS_FABRICABLES, PRODUCTOS_INICIALES, SUBTIPOS_PRODUCTO, TIPOS_PRODUCTO } from '../../pages/produccion/mockData';

const productos = PRODUCTOS_FABRICABLES.map(producto => {
  const registro = PRODUCTOS_INICIALES.find(item => item.codigo === producto.codigo);
  const subtipo = SUBTIPOS_PRODUCTO.find(item => item.idSubTipoProducto === registro?.idSubTipoProducto);
  return { ...producto, idTipoDeProducto: subtipo?.idTipoDeProducto, idSubTipoProducto: subtipo?.idSubTipoProducto };
});

export default function SelectorProductoReceta({ value, onChange, rendimiento, onRendimientoChange }) {
  const [tipo, setTipo] = useState('TODOS');
  const [subtipo, setSubtipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto] = useState(false);
  const delTipo = productos.filter(producto => tipo === 'TODOS' || producto.idTipoDeProducto === tipo);
  const disponibles = delTipo.filter(producto => subtipo === 'TODOS' || producto.idSubTipoProducto === subtipo);
  const filtrado = tipo !== 'TODOS' || subtipo !== 'TODOS';
  const seleccionado = productos.find(producto => producto.codigo === value) || null;
  const limpiar = () => { onChange(null); setBusqueda(''); setAbierto(false); };

  return <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minWidth: 0 }}>
    <TextField select size="small" label="Tipo de producto" value={tipo} onChange={event => {
      setTipo(event.target.value); setSubtipo('TODOS'); limpiar();
    }} sx={{ width: { xs: '100%', sm: 170 } }}>
      <MenuItem value="TODOS">Todos los tipos</MenuItem>
      {TIPOS_PRODUCTO.filter(item => productos.some(producto => producto.idTipoDeProducto === item.idTipoDeProducto)).map(item =>
        <MenuItem key={item.idTipoDeProducto} value={item.idTipoDeProducto}>{item.tipoProducto}</MenuItem>)}
    </TextField>
    <TextField select size="small" label="Subtipo" value={subtipo} onChange={event => {
      setSubtipo(event.target.value); limpiar();
    }} sx={{ width: { xs: '100%', sm: 170 } }}>
      <MenuItem value="TODOS">Todos los subtipos</MenuItem>
      {SUBTIPOS_PRODUCTO.filter(item => delTipo.some(producto => producto.idSubTipoProducto === item.idSubTipoProducto)).map(item =>
        <MenuItem key={item.idSubTipoProducto} value={item.idSubTipoProducto}>{item.subTipoProducto}</MenuItem>)}
    </TextField>
    <Autocomplete size="small" forcePopupIcon={false} options={disponibles} value={seleccionado}
      inputValue={seleccionado ? seleccionado.nombre : busqueda}
      getOptionLabel={producto => producto.nombre} isOptionEqualToValue={(a, b) => a.codigo === b.codigo}
      open={abierto} openOnFocus={filtrado} onOpen={() => { if (filtrado) setAbierto(true); }} onClose={() => setAbierto(false)}
      onInputChange={(_, texto, motivo) => {
        if (motivo === 'input' || motivo === 'clear') {
          onChange(null); setBusqueda(texto); setAbierto(Boolean(texto.trim()) || filtrado);
        }
      }}
      onChange={(_, producto) => { onChange(producto); setBusqueda(''); setAbierto(false); }}
      noOptionsText="No se encontraron coincidencias"
      renderInput={params => <TextField {...params} label="Buscar producto" placeholder="Escribí el nombre del producto" size="small" required />}
      sx={{ flex: { sm: '1 1 220px' }, width: { xs: '100%', sm: 'auto' }, minWidth: 0 }} />
    <TextField size="small" type="number" label="Rendimiento (kg)" value={rendimiento} disabled={!seleccionado}
      onChange={event => onRendimientoChange(event.target.value)} required
      slotProps={{ htmlInput: { min: 0.01, step: 'any' } }}
      sx={{ width: { xs: '100%', sm: 145 }, flexShrink: 0 }} />
  </Box>;
}
