import { useState } from 'react';
import { Autocomplete, Box, MenuItem, TextField } from '@mui/material';
import { DEFAULT_INSUMOS_CATALOG } from './catalog';

const TIPOS_MATERIA_PRIMA = ['Harinas y Cereales', 'Frescos y Granja', 'Lácteos', 'Verduras', 'Carnes', 'Condimentos', 'Packaging'];

const tipoDeInsumo = nombre => {
  const texto = nombre.toLocaleLowerCase('es');
  if (/harina|semol/.test(texto)) return 'Harinas y Cereales';
  if (/huevo|maple/.test(texto)) return 'Frescos y Granja';
  if (/ricotta|queso|muzzarella|parmesano/.test(texto)) return 'Lácteos';
  if (/espinaca|verdura/.test(texto)) return 'Verduras';
  if (/carne|vacuna/.test(texto)) return 'Carnes';
  if (/caja|bandeja|pote|envase/.test(texto)) return 'Packaging';
  return 'Condimentos';
};

export default function BuscadorInsumos({ items = [], catalog = DEFAULT_INSUMOS_CATALOG, disabled = false, onSelect }) {
  const [tipoInsumo, setTipoInsumo] = useState('TODOS');
  const [busquedaInsumo, setBusquedaInsumo] = useState('');
  return <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
    <TextField
      select
      size="small"
      label="Tipo de materia prima"
      value={tipoInsumo}
      onChange={e => { setTipoInsumo(e.target.value); setBusquedaInsumo(''); }}
      sx={{ minWidth: 170 }}
    >
      <MenuItem value="TODOS">Todos los tipos</MenuItem>
      {TIPOS_MATERIA_PRIMA.map(tipo => <MenuItem key={tipo} value={tipo}>{tipo}</MenuItem>)}
    </TextField>
    <Autocomplete
      options={catalog.filter(i =>
        (tipoInsumo === 'TODOS' || tipoDeInsumo(i.nombre) === tipoInsumo) &&
        !items.some(item => item.materiaPrima === i.nombre)
      )}
      value={null}
      inputValue={busquedaInsumo}
      forcePopupIcon={false}
      disabled={disabled}
      onInputChange={(_, value, reason) => setBusquedaInsumo(reason === 'input' ? value : '')}
      onChange={(_, item) => {
        if (!item) return;
        onSelect(item);
        setBusquedaInsumo('');
      }}
      getOptionLabel={item => item.nombre}
      noOptionsText="No se encontraron coincidencias"
      sx={{ width: { xs: '100%', sm: 400 } }}
      renderInput={params => (
        <TextField {...params} size="small" label="Buscar materia prima" placeholder="Escribí el nombre del insumo" />
      )}
    />
  </Box>;
}
