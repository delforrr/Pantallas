import { Box, MenuItem, TextField } from '@mui/material';
import { MEDIOS_DE_PAGO } from './mockData';
import { obtenerComprobantesVenta } from './comprobantesVentaStore';
import { obtenerPedidos } from './pedidosStore';
import { CamposDocumento, ClienteDocumento, FormularioDocumento, ImporteDocumento } from '../../components/ventas/DocumentoFormUI';

export default function CobroFormScreen({ datos, clientes, onCreateCliente, onChange, onSave, onCancel, error, pagos = [] }) {
  const cliente = clientes.find(c => c.idCliente === datos.idCliente);
  const pedidos = obtenerPedidos().filter(p => p.idCliente === datos.idCliente && !p.esCanje && !p.esDonacion);
  const pedido = pedidos.find(p => p.idComprobantePedidoCliente === datos.idComprobantePedidoCliente);
  const factura = pedido ? obtenerComprobantesVenta().find(v => v.idComprobantePedidoCliente === pedido.idComprobantePedidoCliente) : null;
  const yaAbonado = pagos.filter(p => p.idComprobanteVentaCliente === factura?.idComprobanteVentaCliente)
    .reduce((suma, p) => suma + Number(p.montoAbonado || 0), 0);
  const totalDocumento = Number(factura?.total ?? pedido?.total) || 0;
  const saldo = Math.max(0, totalDocumento - yaAbonado - (factura ? 0 : Number(pedido?.señaPagada) || 0));
  const cambiar = cambios => onChange({ ...datos, ...cambios });
  const seleccionarPedido = id => {
    const elegido = pedidos.find(p => p.idComprobantePedidoCliente === Number(id));
    const venta = elegido ? obtenerComprobantesVenta().find(v => v.idComprobantePedidoCliente === elegido.idComprobantePedidoCliente) : null;
    const abonado = pagos.filter(p => p.idComprobanteVentaCliente === venta?.idComprobanteVentaCliente).reduce((suma, p) => suma + Number(p.montoAbonado || 0), 0);
    const pendiente = venta
      ? Math.max(0, Number(venta.total) - abonado)
      : Math.max(0, Number(elegido?.total || 0) - Number(elegido?.señaPagada || 0));
    cambiar({
      idComprobantePedidoCliente: elegido?.idComprobantePedidoCliente ?? '',
      idComprobanteVentaCliente: venta?.idComprobanteVentaCliente ?? null,
      nroPedido: elegido?.nroPedido ?? '',
      medioPago: elegido?.medioPago ?? '',
      idMedioDePagoCliente: MEDIOS_DE_PAGO.find(m => m.descripcion === elegido?.medioPago)?.idMedioDePagoCliente ?? 1,
      montoAbonado: pendiente,
      concepto: elegido ? `Pago pedido ${elegido.nroPedido}${venta ? ` · ${venta.tipoComprobante} ${venta.nroComprobante}` : ''}` : '',
    });
  };
  return <FormularioDocumento title="Registrar cobro" maxWidth={1000} onCancel={onCancel} onSave={onSave} action="Guardar recibo" canSave={Boolean(cliente && pedido && Number(datos.montoAbonado) > 0)} error={error}>
    <CamposDocumento columns={4}>
      <Box sx={{ gridColumn: 'span 2' }}>
        <ClienteDocumento clientes={clientes} value={datos.idCliente} onCreate={onCreateCliente} onChange={c => cambiar({ idCliente: c?.idCliente ?? '', idComprobantePedidoCliente: '', idComprobanteVentaCliente: null, montoAbonado: '' })} />
      </Box>
      <TextField select size="small" required disabled={!cliente} label="Pedido del cliente" value={datos.idComprobantePedidoCliente ?? ''} onChange={event => seleccionarPedido(event.target.value)} sx={{ gridColumn: 'span 2' }}>
        {pedidos.length === 0 && <MenuItem disabled value="">Sin pedidos para este cliente</MenuItem>}
        {pedidos.map(p => <MenuItem key={p.idComprobantePedidoCliente} value={p.idComprobantePedidoCliente}>{`${p.nroPedido} · ${p.tipoPedido} · $${Number(p.total).toLocaleString('es-AR')}`}</MenuItem>)}
      </TextField>
    </CamposDocumento>
    <CamposDocumento columns={3}>
      <TextField select size="small" disabled={!pedido} label="Medio de pago" required value={datos.idMedioDePagoCliente ?? ''}
        onChange={event => cambiar({ idMedioDePagoCliente: event.target.value, medioPago: MEDIOS_DE_PAGO.find(m => m.idMedioDePagoCliente === Number(event.target.value))?.descripcion || '' })}>
        {MEDIOS_DE_PAGO.map(m => <MenuItem key={m.idMedioDePagoCliente} value={m.idMedioDePagoCliente}>{m.descripcion}</MenuItem>)}
      </TextField>
      <TextField size="small" label="Factura asociada" value={factura ? `${factura.tipoComprobante} ${factura.nroComprobante}` : 'Sin factura asociada'} disabled />
      <TextField size="small" label="Estado de la factura" value={factura?.estado || '—'} disabled />
    </CamposDocumento>
    <CamposDocumento columns={3}>
      <TextField disabled={!pedido} type="number" label="Monto abonado ($)" size="small" required value={datos.montoAbonado} onChange={event => cambiar({ montoAbonado: event.target.value })} slotProps={{ htmlInput: { min: 0.01, step: '0.01' } }} />
      <TextField size="small" disabled={!pedido} label="Concepto" required value={datos.concepto || ''} onChange={event => cambiar({ concepto: event.target.value })} />
      <TextField size="small" disabled={!pedido} label="Observaciones" value={datos.observaciones || ''} onChange={event => cambiar({ observaciones: event.target.value })} />
    </CamposDocumento>
    <CamposDocumento columns={2}>
      <ImporteDocumento label={factura ? 'Total de la factura' : 'Total del pedido'} amount={totalDocumento} />
      <ImporteDocumento label="Saldo a pagar" amount={saldo} primary />
    </CamposDocumento>
  </FormularioDocumento>;
}
