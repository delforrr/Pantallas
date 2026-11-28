import FormPage from '../shared/FormPage';
import { useState } from 'react';
import { Alert, Box, MenuItem, TextField, Typography } from '@mui/material';
import { FormSection } from "./ModuleUI";
import { DocumentoUploader } from './DocumentoUploader';
import MateriasPrimasOrdenList from './MateriasPrimasOrdenList';
import { pendingItems, receivePurchase, today } from '../../pages/compras/logic';

const itemsDisponibles = (order, remitos) => {
  if (!order) return [];
  return pendingItems(order, remitos).filter(item => item.pendiente > 0).map(item => ({ ...item, cantidadRecibida: item.pendiente }));
};

const secureSuffix = () => {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return String(10000 + values[0] % 90000);
  }
  return String(10000 + Date.now() % 90000);
};

const generarNumeroRemito = (proveedorId, remitos) => {
  const prefijo = `REM-${String(proveedorId || 0).padStart(4, '0')}-`;
  let numero = `${prefijo}${secureSuffix()}`;
  while (remitos.some(remito => remito.id === numero)) numero = `${prefijo}${secureSuffix()}`;
  return numero;
};

export default function RecepcionForm({
  state,
  initialOrder,
  proveedores = [],
  onClose,
  onReceive
}) {
  const initial = initialOrder ? state.ordenes.find(o => o.id === initialOrder) : null;
  const [form, setForm] = useState(() => ({
    id: '',
    proveedorId: initial?.proveedorId || '',
    ordenCompraId: initialOrder || '',
    fechaEmision: today(),
    fechaEntregaReal: today(),
    observaciones: '',
    documentoUrl: '',
    items: initial ? itemsDisponibles(initial, state.remitos) : []
  }));
  const [error, setError] = useState('');
  const order = state.ordenes.find(o => o.id === form.ordenCompraId);
  const ordenesProveedor = form.proveedorId ? state.ordenes.filter(o => Number(o.proveedorId) === Number(form.proveedorId) && ['Enviada', 'Recibida Parcial'].includes(o.estado) && itemsDisponibles(o, state.remitos).length > 0) : [];
  const proveedoresConOrdenes = proveedores.filter(p => state.ordenes.some(o => Number(o.proveedorId) === Number(p.id) && ['Enviada', 'Recibida Parcial'].includes(o.estado) && itemsDisponibles(o, state.remitos).length > 0));
  const save = event => {
    event.preventDefault();
    try {
      const receipt = {
        ...form,
        id: generarNumeroRemito(order?.proveedorId, state.remitos),
        fechaEntregaReal: today(),
        items: form.items.map(item => ({
          materiaPrima: item.materiaPrima,
          unidad: item.unidad,
          cantidadRecibida: Number(item.cantidadRecibida ?? 0)
        }))
      };
      const next = receivePurchase(state, receipt);
      onReceive(next, next.remitos[0]);
    } catch (reason) {
      setError(reason.message);
      event.currentTarget.querySelector('[aria-invalid="true"], input')?.focus();
    }
  };
  return <FormPage open onClose={onClose} title="Confirmar recepción de mercadería" onSubmit={save} action="Confirmar recepción">
    <FormSection number={1} title="Orden y documento de recepción"><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
    <TextField size="small" autoFocus required select label="Proveedor" value={form.proveedorId} onChange={e => setForm({
      ...form,
      proveedorId: e.target.value,
      ordenCompraId: '',
      items: []
    })}>{proveedoresConOrdenes.map(p => <MenuItem key={p.id} value={p.id} sx={{
        whiteSpace: 'normal'
      }}>{p.razonSocial}</MenuItem>)}</TextField>
    <TextField size="small" required select label="Orden de compra con saldo" value={form.ordenCompraId} disabled={!form.proveedorId} onChange={e => {
      const selected = state.ordenes.find(o => o.id === e.target.value);
      setForm({
        ...form,
        ordenCompraId: e.target.value,
        items: selected ? itemsDisponibles(selected, state.remitos) : []
      });
    }}>{ordenesProveedor.map(o => <MenuItem key={o.id} value={o.id} sx={{
        whiteSpace: 'normal'
      }}>{o.id} · {o.proveedorNombre}</MenuItem>)}{!ordenesProveedor.length && <MenuItem disabled value="">Sin órdenes con saldo para este proveedor</MenuItem>}</TextField>
    {!proveedoresConOrdenes.length && <Alert severity="info" sx={{ gridColumn: '1 / -1' }}>No hay órdenes enviadas con materias primas pendientes de remitir.</Alert>}
    </Box>
    </FormSection><FormSection number={2} title="Materias primas del remito">
    {form.items.length > 0 ? <MateriasPrimasOrdenList modo="recepcion" items={form.items} onChange={items => setForm(previous => ({ ...previous, items }))} /> : <Typography color="text.secondary">{order ? 'No quedan materias primas pendientes de remitir para esta orden.' : 'Seleccioná un proveedor y una orden de compra para cargar sus materias primas.'}</Typography>}
    </FormSection><FormSection number={3} title="Observaciones y adjunto"><TextField size="small" multiline minRows={2} label="Observaciones de recepción" value={form.observaciones} onChange={e => setForm({
      ...form,
      observaciones: e.target.value
    })} />
    <DocumentoUploader label="Remito adjunto" value={form.documentoUrl} onChange={documentoUrl => setForm({
      ...form,
      documentoUrl
    })} />
    </FormSection>
    {error && <Alert severity="error">{error}</Alert>}
  </FormPage>;
}
