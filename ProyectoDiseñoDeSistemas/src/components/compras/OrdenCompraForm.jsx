import FormPage from '../shared/FormPage';
import { useState } from 'react';
import { Alert, Autocomplete, Box, Grid, MenuItem, TextField, Typography } from '@mui/material';
import MateriasPrimasOrdenList from './MateriasPrimasOrdenList';
import BuscadorInsumos from './BuscadorInsumos';
import { FormSection } from "./ModuleUI";
import { INITIAL_FACTURAS } from '../../pages/compras/mockData';
import { itemTotal, nextId, today, validBudget, validItems } from '../../pages/compras/logic';
const CONDICIONES_PAGO = [...new Set(INITIAL_FACTURAS.map(factura => factura.condicionPago).filter(Boolean))];
export default function OrdenCompraForm({
  open,
  onClose,
  initial,
  budget,
  presupuestos,
  proveedores,
  ordenes,
  onSave
}) {
  const [form, setForm] = useState(() => initial ? {
    ...initial,
    modalidad: initial.presupuestoId ? 'presupuesto' : 'directa',
    motivo: initial.motivo || '',
    formaPago: initial.formaPago || '',
    items: initial.items.map(i => ({
      ...i
    }))
  } : {
    modalidad: budget ? 'presupuesto' : '',
    presupuestoId: budget?.id || '',
    proveedorId: budget?.proveedorId || '',
    fechaEmision: today(),
    fechaEntregaEstimada: '',
    formaPago: '',
    motivo: '',
    observaciones: '',
    items: budget?.items.map(i => ({
      ...i
    })) || []
  });
  const [error, setError] = useState('');
  const proveedorSeleccionado = proveedores.find(p => Number(p.id) === Number(form.proveedorId)) || null;
  const eligible = presupuestos.filter(p => validBudget(p) && Number(p.proveedorId) === Number(form.proveedorId));
  const source = presupuestos.find(p => p.id === form.presupuestoId);
  const chooseBudget = value => {
    const selected = presupuestos.find(p => p.id === value);
    setForm(previous => ({
      ...previous,
      presupuestoId: value,
      proveedorId: selected?.proveedorId || '',
      items: selected?.items.map(i => ({
        ...i
      })) || []
    }));
  };
  const save = event => {
    event.preventDefault();
    if (!proveedores.some(p => p.id === Number(form.proveedorId))) {
      setError('Seleccioná un proveedor registrado.');
      return;
    }
    if (form.presupuestoId && (!validBudget(source) || Number(source.proveedorId) !== Number(form.proveedorId))) {
      setError('Seleccioná un presupuesto aceptado y vigente del proveedor.');
      return;
    }
    if (!validItems(form.items)) {
      setError('Completá insumos, cantidades y precios positivos. No repitas el mismo insumo.');
      event.currentTarget.querySelector('[aria-invalid="true"], input')?.focus();
      return;
    }
    if (!form.formaPago.trim()) {
      setError('Indicá la condición de pago acordada.');
      return;
    }
    const provider = proveedores.find(p => p.id === Number(form.proveedorId));
    onSave({
      ...form,
      id: initial?.id || nextId(ordenes, `OC-${today().slice(0, 4)}-`),
      fechaEmision: initial?.fechaEmision || today(),
      presupuestoId: form.presupuestoId || null,
      proveedorId: provider.id,
      proveedorNombre: provider.razonSocial,
      estado: initial?.estado || 'Pendiente',
      total: itemTotal(form.items),
      items: form.items.map(i => ({
        ...i,
        cantidad: Number(i.cantidad),
        precioUnitario: Number(i.precioUnitario),
        subtotal: itemTotal([i])
      }))
    });
  };
  return <FormPage open={open} onClose={onClose} title={initial ? `Editar ${initial.id}` : 'Nueva orden de compra'} onSubmit={save} action={initial ? 'Guardar cambios' : 'Crear orden'} maxWidth="lg">
    <FormSection number={1} title="Proveedor y condiciones"><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
    <Autocomplete options={proveedores} value={proveedorSeleccionado} disabled={Boolean(initial)} getOptionLabel={p => p?.razonSocial || ''} isOptionEqualToValue={(a,b) => a.id === b.id} onChange={(_, p) => setForm(previous => ({ ...previous, modalidad: 'directa', proveedorId: p?.id || '', presupuestoId: '', items: [] }))} renderInput={params => <TextField {...params} size="small" required label="Proveedor" placeholder="Buscar proveedor" />} />
    <TextField size="small" select disabled={!proveedorSeleccionado || Boolean(initial)} label="Presupuesto (opcional)" value={form.presupuestoId} onChange={e => chooseBudget(e.target.value)}>{<MenuItem value="">Sin presupuesto</MenuItem>}{eligible.map(p => <MenuItem key={p.id} value={p.id} sx={{
          whiteSpace: 'normal'
        }}>{p.id} · {p.proveedorNombre}</MenuItem>)}</TextField>{source && <Typography variant="body2" sx={{ gridColumn: '1 / -1' }}>Insumos cargados desde {source.id}.</Typography>}
    </Box><Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6 }}><TextField size="small" fullWidth required type="date" label="Entrega estimada" value={form.fechaEntregaEstimada} onChange={e => setForm({ ...form, fechaEntregaEstimada: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} /></Grid>
      <Grid size={{ xs: 12, sm: 6 }}><TextField select size="small" fullWidth required label="Condición de pago acordada" value={form.formaPago} onChange={e => setForm({ ...form, formaPago: e.target.value })}><MenuItem value="">Seleccioná una condición</MenuItem>{CONDICIONES_PAGO.map(condicion => <MenuItem key={condicion} value={condicion}>{condicion}</MenuItem>)}</TextField></Grid>
    </Grid>

    </FormSection><FormSection number={2} title="Insumos e importes"><MateriasPrimasOrdenList items={form.items} onChange={items => setForm(previous => ({ ...previous, items }))}>
      {!form.presupuestoId && <BuscadorInsumos
        items={form.items}
        disabled={!proveedorSeleccionado}
        onSelect={item => setForm(previous => ({
          ...previous,
          items: [...previous.items, {
            id: Date.now(),
            materiaPrima: item.nombre,
            unidad: item.unidad,
            cantidad: '',
            precioUnitario: item.precioSugerido,
            subtotal: 0
          }]
        }))}
      />}

    </MateriasPrimasOrdenList>
    <TextField size="small" multiline minRows={2} label="Observaciones de la orden" value={form.observaciones || ''} onChange={e => setForm({
      ...form,
      observaciones: e.target.value
    })} />
    </FormSection>{error && <Alert severity="error" tabIndex={-1}>{error}</Alert>}
  </FormPage>;
}
