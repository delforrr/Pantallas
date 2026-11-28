import { Box, MenuItem, TextField } from '@mui/material';
import { obtenerPedidos } from './pedidosStore';
import { CamposDocumento, ClienteDocumento, FormularioDocumento, ImporteDocumento, ProductosDocumento } from '../../components/ventas/DocumentoFormUI';

export default function ComprobanteVentaFormScreen({ datos, clientes, onCreateCliente, onChange, onSave, onCancel, error }) {
  const cliente = clientes.find(c => c.idCliente === datos.idCliente);
  const pedidos = obtenerPedidos().filter(p => p.idCliente === datos.idCliente && !p.esCanje && !p.esDonacion);
  const pedido = pedidos.find(p => p.idComprobantePedidoCliente === datos.idComprobantePedidoCliente);
  const cambiar = cambios => onChange({ ...datos, ...cambios });
  const items = datos.items || [];
  const bruto = items.reduce((suma, item) => suma + (Number(item.subtotal) || Number(item.cantidad) * Number(item.precioUnitario)), 0);
  const total = bruto * (1 - (Number(pedido?.descuentoAplicado) || 0) / 100);
  const seleccionarPedido = id => {
    const elegido = pedidos.find(p => p.idComprobantePedidoCliente === Number(id));
    const itemsPedido = (elegido?.items || []).map(item => ({ ...item }));
    cambiar({ idComprobantePedidoCliente: elegido?.idComprobantePedidoCliente ?? '', items: itemsPedido, medioPago: elegido?.medioPago || '', tipoIva: cliente?.tipoIva || '' });
  };
  return <FormularioDocumento title="Nuevo comprobante de venta" maxWidth={1000} onCancel={onCancel} onSave={onSave} action="Emitir comprobante" canSave={Boolean(cliente && pedido && total > 0)} error={error}>
    <CamposDocumento columns={5}>
      <Box sx={{ gridColumn: 'span 2' }}>
        <ClienteDocumento clientes={clientes} value={datos.idCliente} onCreate={onCreateCliente} onChange={c => cambiar({ idCliente: c?.idCliente ?? '', tipoIva: c?.tipoIva || '', idComprobantePedidoCliente: '', medioPago: '', items: [] })} />
      </Box>
      <TextField select size="small" required disabled={!cliente} label="Pedido del cliente" value={datos.idComprobantePedidoCliente ?? ''} onChange={event => seleccionarPedido(event.target.value)} sx={{ gridColumn: 'span 2' }}>
        {pedidos.length === 0 && <MenuItem disabled value="">Sin pedidos para este cliente</MenuItem>}
        {pedidos.map(p => <MenuItem key={p.idComprobantePedidoCliente} value={p.idComprobantePedidoCliente}>{`${p.nroPedido} · ${p.tipoPedido} · $${Number(p.total).toLocaleString('es-AR')}`}</MenuItem>)}
      </TextField>
      <TextField select size="small" required disabled={!cliente} label="Tipo de comprobante" value={datos.tipoComprobante} onChange={event => cambiar({ tipoComprobante: event.target.value })}>
        <MenuItem value="Factura A">Factura A</MenuItem><MenuItem value="Factura B">Factura B</MenuItem><MenuItem value="Recibo Venta">Recibo de venta</MenuItem>
      </TextField>
    </CamposDocumento>
    <CamposDocumento columns={2}>
      <TextField size="small" label="Medio de pago (del pedido)" value={pedido?.medioPago || ''} disabled placeholder="Seleccioná un pedido" slotProps={{ input: { readOnly: true } }} />
      <TextField size="small" label="Condición de IVA del cliente" value={cliente?.tipoIva || ''} disabled slotProps={{ input: { readOnly: true } }} />
    </CamposDocumento>
    {pedido && <ProductosDocumento items={items} inmutables={pedido.items?.length || 0} disabled={!cliente} onChange={nuevosItems => cambiar({ items: nuevosItems })} />}
    <CamposDocumento columns={3}>
      <ImporteDocumento label="Importe neto" amount={total / 1.21} />
      <ImporteDocumento label="IVA (21%)" amount={total - total / 1.21} />
      <ImporteDocumento label="Total" amount={total} primary />
    </CamposDocumento>
  </FormularioDocumento>;
}
