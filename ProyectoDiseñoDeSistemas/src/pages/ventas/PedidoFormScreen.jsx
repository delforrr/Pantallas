import { Alert, Box, Button, Checkbox, Chip, FormControlLabel, MenuItem, TextField, Typography } from '@mui/material';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import { INITIAL_PRESUPUESTOS, INITIAL_COMPROBANTES_VENTA, CATALOGO_PRODUCTOS_VENTAS, MEDIOS_DE_PAGO, DIAS_ENTREGA_SEMANAL, calcularEstadoMoroso } from './mockData';
import { BuscadorDocumento, CamposDocumento, ClienteDocumento, FormularioDocumento, ImporteDocumento, ProductosDocumento } from '../../components/ventas/DocumentoFormUI';

export default function PedidoFormScreen({
  datos,
  pedidos = [],
  clientes,
  onChange,
  onCreateCliente,
  onIrAClientes,
  onSelectPresupuesto,
  onSave,
  onCancel,
  isEditing,
  subtotal,
  total,
  error,
}) {
  const cliente = clientes.find((c) => c.idCliente === datos.idCliente);
  const mayorista = ['Mayorista', 'Semanal'].includes(datos.tipoPedido);
  const sinCargo = datos.esCanje || datos.esDonacion || datos.tipoPedido === 'Donación' || datos.tipoPedido === 'Canje';
  const cambiar = (cambios) => onChange({ ...datos, ...cambios });
  const dias = (datos.diaEntregaHabitual || '').split(',').map((d) => d.trim()).filter(Boolean);

  const presupuestosCliente = INITIAL_PRESUPUESTOS.filter(
    (p) =>
      p.idCliente === datos.idCliente &&
      (datos.tipoPedido === 'Semanal' ? p.tipoPedido.toLowerCase().includes('semanal') : !p.tipoPedido.toLowerCase().includes('semanal'))
  );

  // Pedidos previos del cliente para asociar al canje
  const pedidosPreviosCliente = (pedidos || []).filter(
    (p) =>
      p.idCliente === datos.idCliente &&
      !p.esCanje &&
      !p.esDonacion &&
      p.idComprobantePedidoCliente !== datos.idComprobantePedidoCliente
  );

  const pedidoOrigenSeleccionado =
    pedidosPreviosCliente.find((p) => p.idComprobantePedidoCliente === datos.idPedidoOrigen) || null;

  const sinBase = !cliente || !datos.tipoPedido;
  const canjeInvalido = datos.esCanje && !datos.idPedidoOrigen;
  const canSave = !sinBase && datos.items.length > 0 && !canjeInvalido;

  const conEnvio = datos.conEnvio ?? Boolean(datos.domicilioEntrega && datos.domicilioEntrega !== 'Retiro en Local Comercial');
  const armarDomicilio = (calle, altura, localidad) =>
    [[calle, altura].filter(Boolean).join(' '), localidad].filter(Boolean).join(', ') || 'Retiro en Local Comercial';

  const actualizarDireccion = (cambios) =>
    cambiar({
      ...cambios,
      domicilioEntrega: armarDomicilio(
        cambios.calleEntrega ?? datos.calleEntrega,
        cambios.alturaEntrega ?? datos.alturaEntrega,
        cambios.localidadEntrega ?? datos.localidadEntrega
      ),
    });

  return (
    <FormularioDocumento
      title={
        isEditing
          ? datos.esCanje
            ? 'Editar canje'
            : 'Editar pedido'
          : datos.esCanje
          ? 'Nuevo canje por mal estado'
          : datos.esDonacion
          ? 'Nueva donación'
          : 'Nuevo pedido'
      }
      onCancel={onCancel}
      onSave={onSave}
      action={isEditing ? 'Guardar cambios' : 'Guardar pedido'}
      canSave={canSave}
      error={error}
      maxWidth={1000}
    >
      {cliente && calcularEstadoMoroso(cliente, INITIAL_COMPROBANTES_VENTA).esMoroso && (
        <Chip label="Cliente Moroso" color="error" size="small" sx={{ mb: 2, fontWeight: 700 }} />
      )}

      {/* Alerta explicativa si el cliente seleccionado no tiene pedidos previos */}
      {datos.esCanje && cliente && pedidosPreviosCliente.length === 0 && (
        <Alert severity="warning" sx={{ mb: 2, borderRadius: '10px' }}>
          El cliente <strong>{cliente.razonSocial}</strong> no registra pedidos previos en el sistema. Para registrar un canje es obligatorio que esté asociado a un pedido anterior realizado por el cliente.
        </Alert>
      )}

      <CamposDocumento columns={mayorista ? 5 : 4}>
        <Box sx={{ gridColumn: 'span 2' }}>
          <ClienteDocumento
            clientes={clientes}
            value={datos.idCliente}
            onCreate={onIrAClientes ? undefined : onCreateCliente}
            onIrAClientes={onIrAClientes}
            onChange={(c) =>
              cambiar({
                idCliente: c?.idCliente ?? '',
                idPresupuestoCliente: '',
                idPedidoOrigen: null,
                nroPedidoOrigen: '',
                telefonoPedido: c?.telefono || '',
                calleEntrega: c?.calle || '',
                alturaEntrega: c?.altura || '',
                localidadEntrega: c?.localidad || '',
                domicilioEntrega: conEnvio && c?.calle ? armarDomicilio(c.calle, c.altura, c.localidad) : 'Retiro en Local Comercial',
              })
            }
          />
        </Box>
        <TextField
          select
          size="small"
          required
          label="Tipo de pedido"
          value={datos.tipoPedido}
          disabled={!cliente}
          onChange={(event) => {
            const tipo = event.target.value;
            const min = ['Mayorista', 'Semanal'].includes(tipo) ? 10 : 1;
            const esDonacion = tipo === 'Donación';
            const esCanje = tipo === 'Canje' || (datos.esCanje && tipo !== 'Minorista' && tipo !== 'Mayorista' && tipo !== 'Semanal');
            const esSinCargoCalculado = esDonacion || esCanje || tipo === 'Canje';
            const items = datos.items.map((item) => {
              if (esDonacion || esCanje || tipo === 'Canje') return { ...item, precioUnitario: 0, subtotal: 0 };
              if (datos.tipoPedido === 'Donación' || datos.tipoPedido === 'Canje') {
                const precio =
                  CATALOGO_PRODUCTOS_VENTAS.find((p) => p.idProductoCompuesto === item.idProductoCompuesto)?.precioUnitario ??
                  item.precioUnitario;
                return { ...item, precioUnitario: precio, subtotal: Number(item.cantidad) * precio };
              }
              const cantidad = Math.max(min, Number(item.cantidad));
              return { ...item, cantidad, subtotal: cantidad * item.precioUnitario };
            });
            cambiar({
              tipoPedido: tipo,
              esDonacion,
              esCanje: tipo === 'Canje' ? true : esDonacion ? false : datos.esCanje,
              idPresupuestoCliente: '',
              idPedidoOrigen: tipo === 'Canje' || datos.esCanje ? datos.idPedidoOrigen : null,
              nroPedidoOrigen: tipo === 'Canje' || datos.esCanje ? datos.nroPedidoOrigen : '',
              diaEntregaHabitual: tipo === 'Semanal' ? datos.diaEntregaHabitual || '' : '',
              descuentoAplicado: esSinCargoCalculado ? 100 : min === 10 ? 10 : 0,
              items,
            });
          }}
        >
          <MenuItem value="Minorista">Minorista</MenuItem>
          <MenuItem value="Mayorista">Evento (Mayorista)</MenuItem>
          <MenuItem value="Semanal">Semanal</MenuItem>
          <MenuItem value="Donación">Donación (sin costo)</MenuItem>
          <MenuItem value="Canje">Canje por Mal Estado ($0)</MenuItem>
        </TextField>

        {mayorista && (
          <BuscadorDocumento
            disabled={sinBase}
            options={presupuestosCliente}
            value={presupuestosCliente.find((p) => p.idPresupuestoCliente === datos.idPresupuestoCliente) || null}
            getOptionLabel={(p) => `${p.nroPresupuesto} · ${p.clienteNombre}`}
            isOptionEqualToValue={(a, b) => a.idPresupuestoCliente === b.idPresupuestoCliente}
            onChange={(_, presupuesto) => onSelectPresupuesto(presupuesto?.idPresupuestoCliente ?? '')}
            renderInput={(params) => <TextField {...params} label="Presupuesto de origen" size="small" />}
          />
        )}

        <FormControlLabel
          sx={{ m: 0, mr: 2, justifySelf: 'end', whiteSpace: 'nowrap' }}
          label="Con envío"
          control={
            <Checkbox
              size="small"
              checked={conEnvio}
              disabled={sinBase}
              onChange={(event) =>
                cambiar({
                  conEnvio: event.target.checked,
                  domicilioEntrega: event.target.checked
                    ? armarDomicilio(datos.calleEntrega, datos.alturaEntrega, datos.localidadEntrega)
                    : 'Retiro en Local Comercial',
                })
              }
            />
          }
        />
      </CamposDocumento>

      {/* Selector Obligatorio de Pedido Previo para Canjes */}
      {datos.esCanje && (
        <CamposDocumento columns={pedidoOrigenSeleccionado ? 2 : 1}>
          <Box sx={{ minWidth: 0 }}>
            <BuscadorDocumento
              disabled={!cliente || pedidosPreviosCliente.length === 0}
              options={pedidosPreviosCliente}
              value={pedidoOrigenSeleccionado}
              getOptionLabel={(p) =>
                `${p.nroPedido} · ${p.fechaEmision} (${(p.items || []).map((i) => `${i.cantidad}x ${i.productoNombre}`).join(', ')})`
              }
              isOptionEqualToValue={(a, b) => a.idComprobantePedidoCliente === b.idComprobantePedidoCliente}
              onChange={(_, pedidoOrigen) => {
                if (!pedidoOrigen) {
                  cambiar({ idPedidoOrigen: null, nroPedidoOrigen: '' });
                  return;
                }
                const itemsOrigen = (pedidoOrigen.items || []).map((i, idx) => ({
                  idDetallePedidoCliente: idx + 1,
                  idProductoCompuesto: i.idProductoCompuesto,
                  productoNombre: i.productoNombre,
                  cantidad: i.cantidad,
                  precioUnitario: 0,
                  subtotal: 0,
                }));
                cambiar({
                  idPedidoOrigen: pedidoOrigen.idComprobantePedidoCliente,
                  nroPedidoOrigen: pedidoOrigen.nroPedido,
                  items: datos.items.length === 0 ? itemsOrigen : datos.items,
                  observaciones:
                    datos.observaciones ||
                    `Canje sin cargo por reposición de mercadería correspondiente al pedido ${pedidoOrigen.nroPedido}.`,
                  calleEntrega: datos.calleEntrega || pedidoOrigen.calleEntrega || '',
                  alturaEntrega: datos.alturaEntrega || pedidoOrigen.alturaEntrega || '',
                  localidadEntrega: datos.localidadEntrega || pedidoOrigen.localidadEntrega || '',
                  domicilioEntrega: datos.domicilioEntrega || pedidoOrigen.domicilioEntrega || 'Retiro en Local Comercial',
                  conEnvio: datos.conEnvio ?? pedidoOrigen.conEnvio ?? false,
                  idMedioDePagoCliente: datos.idMedioDePagoCliente || pedidoOrigen.idMedioDePagoCliente || 1,
                  medioPago: datos.medioPago || pedidoOrigen.medioPago || 'Efectivo',
                });
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Pedido previo de origen (Obligatorio) *"
                  placeholder={
                    !cliente
                      ? 'Primero seleccioná un cliente'
                      : pedidosPreviosCliente.length === 0
                      ? 'Sin pedidos previos disponibles'
                      : 'Seleccioná el pedido original a canjear'
                  }
                  size="small"
                  required
                  error={datos.esCanje && !datos.idPedidoOrigen && Boolean(cliente)}
                  helperText={
                    !cliente
                      ? 'Seleccioná un cliente para consultar sus pedidos previos'
                      : pedidosPreviosCliente.length === 0
                      ? 'El cliente no tiene pedidos registrados para canjear'
                      : !datos.idPedidoOrigen
                      ? 'Campo obligatorio: seleccioná el pedido de origen'
                      : `Asociado al pedido previo ${datos.nroPedidoOrigen}`
                  }
                />
              )}
            />
          </Box>

          {pedidoOrigenSeleccionado && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', p: 1, bgcolor: 'action.hover', borderRadius: '10px' }}>
              <Chip
                icon={<ChangeCircleIcon />}
                label={`Origen: ${pedidoOrigenSeleccionado.nroPedido} (${pedidoOrigenSeleccionado.fechaEmision})`}
                color="warning"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => {
                  const itemsOrigen = (pedidoOrigenSeleccionado.items || []).map((i, idx) => ({
                    idDetallePedidoCliente: idx + 1,
                    idProductoCompuesto: i.idProductoCompuesto,
                    productoNombre: i.productoNombre,
                    cantidad: i.cantidad,
                    precioUnitario: 0,
                    subtotal: 0,
                  }));
                  cambiar({ items: itemsOrigen });
                }}
                sx={{ textTransform: 'none', fontSize: '0.8rem', borderRadius: '8px' }}
              >
                Cargar productos del pedido original
              </Button>
            </Box>
          )}
        </CamposDocumento>
      )}

      <CamposDocumento columns={(conEnvio ? 7 : 6) + (datos.tipoPedido === 'Semanal' ? 1 : 0)}>
        {conEnvio ? (
          <>
            <TextField
              size="small"
              label="Localidad"
              disabled={sinBase}
              value={datos.localidadEntrega || ''}
              onChange={(event) => actualizarDireccion({ localidadEntrega: event.target.value })}
            />
            <TextField
              size="small"
              label="Calle"
              disabled={sinBase}
              value={datos.calleEntrega || ''}
              onChange={(event) => actualizarDireccion({ calleEntrega: event.target.value })}
            />
            <TextField
              size="small"
              label="Altura"
              disabled={sinBase}
              value={datos.alturaEntrega || ''}
              onChange={(event) => actualizarDireccion({ alturaEntrega: event.target.value })}
            />
          </>
        ) : (
          <Box sx={{ gridColumn: 'span 2' }}>
            <TextField fullWidth size="small" label="Dirección de entrega o retiro" disabled value="Retiro en Local Comercial" />
          </Box>
        )}
        <TextField
          size="small"
          label="Teléfono"
          type="tel"
          disabled={sinBase}
          value={datos.telefonoPedido || ''}
          onChange={(event) => cambiar({ telefonoPedido: event.target.value })}
        />
        <TextField
          select
          size="small"
          required
          label="Medio de pago"
          disabled={sinBase}
          value={datos.idMedioDePagoCliente ?? ''}
          onChange={(event) =>
            cambiar({
              idMedioDePagoCliente: event.target.value,
              medioPago: MEDIOS_DE_PAGO.find((m) => m.idMedioDePagoCliente === Number(event.target.value))?.descripcion || '',
            })
          }
        >
          {MEDIOS_DE_PAGO.map((medio) => (
            <MenuItem key={medio.idMedioDePagoCliente} value={medio.idMedioDePagoCliente}>
              {medio.descripcion}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          label="Fecha de entrega"
          type="date"
          required
          disabled={sinBase}
          value={datos.fechaEntregaEstimada || ''}
          onChange={(event) => cambiar({ fechaEntregaEstimada: event.target.value })}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: datos.fechaEmision } }}
        />
        <TextField
          size="small"
          label="Hora de entrega"
          type="time"
          required
          disabled={sinBase}
          value={datos.horaEntregaEstimada || ''}
          onChange={(event) => cambiar({ horaEntregaEstimada: event.target.value })}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        {datos.tipoPedido === 'Semanal' && (
          <TextField
            select
            size="small"
            label="Días de entrega"
            value={dias}
            disabled={sinBase}
            onChange={(event) => cambiar({ diaEntregaHabitual: event.target.value.join(', ') })}
            slotProps={{ select: { multiple: true, renderValue: (seleccion) => seleccion.join(', ') } }}
          >
            {DIAS_ENTREGA_SEMANAL.map((dia) => (
              <MenuItem key={dia} value={dia}>
                {dia}
              </MenuItem>
            ))}
          </TextField>
        )}
      </CamposDocumento>

      <ProductosDocumento
        items={datos.items}
        onChange={(items) => cambiar({ items })}
        disabled={sinBase}
        minimo={mayorista ? 10 : 1}
        sinCargo={sinCargo}
      />

      <CamposDocumento columns={5}>
        <Box sx={{ gridColumn: 'span 2' }}>
          <TextField
            fullWidth
            label="Observaciones"
            size="small"
            disabled={sinBase}
            value={datos.observaciones || ''}
            onChange={(event) => cambiar({ observaciones: event.target.value })}
          />
        </Box>
        <ImporteDocumento label="Subtotal" amount={subtotal} />
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="caption" color="text.secondary">
            {sinCargo ? 'Sin cargo' : mayorista ? 'Mayorista (10%)' : 'Descuento'}
          </Typography>
          <Typography variant="body2">{sinCargo ? 'Canje o donación' : `${datos.descuentoAplicado || 0}%`}</Typography>
        </Box>
        <ImporteDocumento label="Total" amount={total} primary />
      </CamposDocumento>
    </FormularioDocumento>
  );
}
