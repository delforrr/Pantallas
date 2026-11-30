import FormPage, { FormBlock } from '../../components/shared/FormPage';
import PedidoFormScreen from './PedidoFormScreen';
import { emisionActual, validarProductos } from './documentoHelpers';
import { nombreCatalogo } from '../administracion/catalogos';
import { useApp, useNombreEstado } from '../../context/AppContext';
import { RecordIcon } from '../../components/shared/ModuleUI';
import { useState, useMemo } from 'react';
import { Box, Paper, Typography, Button, TextField, InputAdornment, FormControl, InputLabel, Select, MenuItem, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CloseIcon from '@mui/icons-material/Close';

import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PriceCheckIcon from '@mui/icons-material/PriceCheck';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';

import { INITIAL_PRESUPUESTOS, MEDIOS_DE_PAGO } from './mockData';
import { saveCobroDraft } from './cobroDraft';
import { obtenerClientes, guardarClientes } from './clientesStore';
import { obtenerPedidos, guardarPedidos } from './pedidosStore';
import { DetalleItemsVentasTable, ComprobanteDocumentWrapper } from '../../components/ventas';

let retornoPedido = null;
function recuperarRetornoPedido() {
  if (retornoPedido) return retornoPedido;
  try {
    const borrador = sessionStorage.getItem('pastafab_pedido_borrador');
    const idCliente = sessionStorage.getItem('pastafab_cliente_para_pedido');
    sessionStorage.removeItem('pastafab_pedido_borrador');
    sessionStorage.removeItem('pastafab_cliente_para_pedido');
    const cliente = idCliente ? obtenerClientes().find(c => c.idCliente === Number(idCliente)) : null;
    retornoPedido = { borrador: borrador ? JSON.parse(borrador) : null, cliente };
  } catch {
    retornoPedido = { borrador: null, cliente: null };
  }
  return retornoPedido;
}

export const PedidosScreen = () => {
  const nombreEstado = useNombreEstado();
  const { catalogos, navigate } = useApp();
  const regreso = useMemo(() => recuperarRetornoPedido(), []);
  const vendedores = catalogos.empleados.filter(e => e.area === 'Ventas');
  const vendedorInicial = { id: 101, nombre: 'Juan Borlini' };
  const [pedidos, setPedidos] = useState(() => obtenerPedidos().map(pedido => ({ ...pedido, items: pedido.items.map(item => ({ ...item })) })));

  const actualizarPedidos = actualizador => setPedidos(prev => {
    const siguiente = typeof actualizador === 'function' ? actualizador(prev) : actualizador;
    guardarPedidos(siguiente);
    return siguiente;
  });
  const [clientesList, setClientesList] = useState(() => obtenerClientes().map(cliente => ({ ...cliente })));
  const [searchTerm, setSearchTerm] = useState('');
  const [tipoFilter, setTipoFilter] = useState('TODOS');
  const [estadoFilter, setEstadoFilter] = useState('TODOS');

  // Modales
  const [openForm, setOpenForm] = useState(Boolean(regreso.borrador || regreso.cliente));
  const [formError, setFormError] = useState('');
  const [openDetail, setOpenDetail] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openRegistrarPago, setOpenRegistrarPago] = useState(false);

  // Selecciones
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Registrar Pago Form
  const [modoPago, setModoPago] = useState('');
  const [idMedioDePagoCliente, setIdMedioDePagoCliente] = useState('');

  // Form State Inicial Pedido
  const initialFormState = {
    nroPedido: '',
    idPresupuestoCliente: '',
    idCliente: '',
    tipoPedido: '',
    diaEntregaHabitual: '',
    domicilioEntrega: 'Retiro en Local Comercial',
    conEnvio: false,
    telefonoPedido: '',
    fechaEmision: '2026-09-24',
    fechaEntregaEstimada: '',
    horaEntregaEstimada: '',
    idEmpleado: vendedorInicial?.id ?? '',
    vendedor: vendedorInicial?.nombre ?? '',
    idMedioDePagoCliente: '',
    medioPago: '',
    estadoPedido: 'Pendiente',
    señaExigida: 0,
    señaPagada: 0,
    esCanje: false,
    idPedidoOrigen: null,
    nroPedidoOrigen: '',
    esDonacion: false,
    descuentoAplicado: 0,
    observaciones: '',
    items: [],
    ...(regreso.borrador || {}),
    ...(regreso.cliente ? {
      idCliente: regreso.cliente.idCliente,
      telefonoPedido: regreso.cliente.telefono || '',
      calleEntrega: regreso.cliente.calle || '',
      alturaEntrega: regreso.cliente.altura || '',
      localidadEntrega: regreso.cliente.localidad || '',
      domicilioEntrega: regreso.borrador?.conEnvio && regreso.cliente.calle
        ? `${regreso.cliente.calle} ${regreso.cliente.altura || ''}, ${regreso.cliente.localidad || ''}`.trim()
        : 'Retiro en Local Comercial',
    } : {}),
  };

  const [formData, setFormData] = useState(initialFormState);

  // Handler para cargar datos desde un Presupuesto Existente
  const handleSelectPresupuesto = (idPresupuesto) => {
    if (!idPresupuesto) {
      setFormData((prev) => ({ ...prev, idPresupuestoCliente: '' }));
      return;
    }

    const presupuesto = INITIAL_PRESUPUESTOS.find((p) => p.idPresupuestoCliente === Number(idPresupuesto));
    if (!presupuesto) return;

    const clienteObj = clientesList.find((c) => c.idCliente === presupuesto.idCliente);

    const mappedItems = (presupuesto.items || []).map((item, idx) => ({
      idDetallePedidoCliente: idx + 1,
      idProductoCompuesto: item.idProductoCompuesto,
      productoNombre: item.productoNombre,
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
      subtotal: item.subtotal,
    }));

    const esSemanal = presupuesto.tipoPedido.toLowerCase().includes('semanal');
    const tipoPedidoMapped = esSemanal ? 'Semanal' : 'Mayorista';
    const origenPedido = esSemanal ? 'Semanal' : 'Evento (Mayorista)';

    setFormData((prev) => ({
      ...prev,
      idPresupuestoCliente: presupuesto.idPresupuestoCliente,
      idCliente: presupuesto.idCliente,
      tipoPedido: tipoPedidoMapped,
      diaEntregaHabitual: esSemanal ? prev.diaEntregaHabitual || 'Lunes' : '',
      telefonoPedido: clienteObj?.telefono || '',
      calleEntrega: clienteObj?.calle || prev.calleEntrega,
      alturaEntrega: clienteObj?.altura || prev.alturaEntrega,
      localidadEntrega: clienteObj?.localidad || prev.localidadEntrega,
      conEnvio: Boolean(clienteObj?.calle),
      descuentoAplicado: 10,
      señaExigida: presupuesto.adelanto50Requerido || 0,
      señaPagada: presupuesto.adelanto50Requerido || 0,
      observaciones: `Generado a partir del Presupuesto ${presupuesto.nroPresupuesto} - Pedido ${origenPedido} (${presupuesto.tipoPedido}). ${presupuesto.observaciones || ''}`,
      items: mappedItems,
    }));
  };

  // Filtrado
  const filteredPedidos = useMemo(() => {
    return pedidos.filter((item) => {
      const matchSearch =
        item.nroPedido.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.clienteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tipoPedido.toLowerCase().includes(searchTerm.toLowerCase());

      const matchTipo =
        tipoFilter === 'TODOS' ||
        (tipoFilter === 'CANJE' && item.esCanje) ||
        (tipoFilter === 'DONACION' && item.esDonacion) ||
        (tipoFilter === 'MAYORISTA' && item.tipoPedido === 'Mayorista') ||
        (tipoFilter === 'MINORISTA' && item.tipoPedido === 'Minorista') ||
        (tipoFilter === 'SEMANAL' && item.tipoPedido === 'Semanal');

      const matchEstado =
        estadoFilter === 'TODOS' || item.estadoPedido.toUpperCase() === estadoFilter.toUpperCase();

      return matchSearch && matchTipo && matchEstado;
    });
  }, [pedidos, searchTerm, tipoFilter, estadoFilter]);

  // Cálculos de Totales del Formulario
  const esSinCargo = formData.esCanje || formData.esDonacion || formData.tipoPedido === 'Donación';

  const subtotalForm = useMemo(() => {
    if (esSinCargo) return 0;
    return (formData.items || []).reduce((acc, curr) => acc + (curr.subtotal || 0), 0);
  }, [formData.items, esSinCargo]);

  const totalForm = useMemo(() => {
    if (esSinCargo) return 0;
    const desc = (subtotalForm * (formData.descuentoAplicado || 0)) / 100;
    return subtotalForm - desc;
  }, [subtotalForm, formData.descuentoAplicado, esSinCargo]);

  const saldoPago = selectedPedido ? Math.max(0, Number(selectedPedido.total) - Number(selectedPedido.señaPagada || 0)) : 0;
  const montoSenia = selectedPedido ? Math.round(Number(selectedPedido.total) * 0.5 * 100) / 100 : 0;

  // Handlers
  const handleOpenNewForm = (tipoEspecial = 'REGULAR') => {
    setIsEditing(false);
    const nextNum = pedidos.length + 1;
    const generatedNro = `PED-2026-00${nextNum}`;

    if (tipoEspecial === 'CANJE') {
      setFormData({
        ...initialFormState,
        nroPedido: generatedNro,
        tipoPedido: 'Canje',
        esCanje: true,
        idPedidoOrigen: null,
        nroPedidoOrigen: '',
        descuentoAplicado: 100,
        observaciones: '',
        items: [],
      });
    } else if (tipoEspecial === 'DONACION') {
      setFormData({
        ...initialFormState,
        nroPedido: generatedNro,
        tipoPedido: 'Donación',
        esDonacion: true,
        descuentoAplicado: 100,
        observaciones: '',
        items: [],
      });
    } else {
      setFormData({ ...initialFormState, nroPedido: generatedNro });
    }
    setFormData(prev => ({ ...prev, ...emisionActual(), idCliente: '', telefonoPedido: '', items: [], fechaEntregaEstimada: '' }));
    setFormError('');
    setOpenForm(true);
  };

  const handleCrearCanjeDePedido = (pedidoOrigen) => {
    setIsEditing(false);
    const nextNum = pedidos.length + 1;
    const generatedNro = `PED-2026-00${nextNum}`;
    const itemsCanje = (pedidoOrigen.items || []).map((i, idx) => ({
      idDetallePedidoCliente: idx + 1,
      idProductoCompuesto: i.idProductoCompuesto,
      productoNombre: i.productoNombre,
      cantidad: i.cantidad,
      precioUnitario: 0,
      subtotal: 0,
    }));
    setFormData({
      ...initialFormState,
      nroPedido: generatedNro,
      tipoPedido: 'Canje',
      esCanje: true,
      idPedidoOrigen: pedidoOrigen.idComprobantePedidoCliente,
      nroPedidoOrigen: pedidoOrigen.nroPedido,
      idCliente: pedidoOrigen.idCliente,
      clienteNombre: pedidoOrigen.clienteNombre,
      telefonoPedido: pedidoOrigen.telefonoPedido || '',
      calleEntrega: pedidoOrigen.calleEntrega || '',
      alturaEntrega: pedidoOrigen.alturaEntrega || '',
      localidadEntrega: pedidoOrigen.localidadEntrega || '',
      domicilioEntrega: pedidoOrigen.domicilioEntrega || 'Retiro en Local Comercial',
      conEnvio: pedidoOrigen.conEnvio ?? false,
      idMedioDePagoCliente: pedidoOrigen.idMedioDePagoCliente || 1,
      medioPago: pedidoOrigen.medioPago || 'Efectivo',
      descuentoAplicado: 100,
      observaciones: `Canje sin cargo por reposición de productos del pedido ${pedidoOrigen.nroPedido}.`,
      items: itemsCanje,
      ...emisionActual(),
      fechaEntregaEstimada: '',
    });
    setFormError('');
    setOpenForm(true);
  };

  const handleIrAClientes = () => {
    retornoPedido = null;
    try {
      sessionStorage.setItem('pastafab_pedido_borrador', JSON.stringify(formData));
      sessionStorage.setItem('pastafab_clientes_desde_pedido', '1');
    } catch {
      // El borrador es opcional si el almacenamiento no está disponible.
    }
    navigate('clientes');
  };

  const handleOpenEditForm = (item) => {
    setIsEditing(true);
    setSelectedPedido(item);
    setFormData({
      ...item,
      idPedidoOrigen: item.idPedidoOrigen || null,
      nroPedidoOrigen: item.nroPedidoOrigen || '',
      conEnvio: item.conEnvio ?? Boolean(item.domicilioEntrega && item.domicilioEntrega !== 'Retiro en Local Comercial'),
      items: item.items.map((i) => ({ ...i })),
      descuentoAplicado:
        item.esCanje || item.esDonacion || item.tipoPedido === 'Donación' || item.tipoPedido === 'Canje'
          ? 100
          : ['Mayorista', 'Semanal'].includes(item.tipoPedido)
          ? 10
          : item.descuentoAplicado || 0,
    });
    setFormError('');
    setOpenForm(true);
  };

  const handleOpenDetail = (item) => {
    setSelectedPedido(item);
    setOpenDetail(true);
  };

  const handleOpenRegistrarPagoModal = (item) => {
    setSelectedPedido(item);
    setModoPago('');
    setIdMedioDePagoCliente('');
    setOpenRegistrarPago(true);
  };

  const handleOpenDelete = (item) => {
    setSelectedPedido(item);
    setOpenDelete(true);
  };

  const handleCreateCliente = datos => {
    const cliente = { ...datos, idCliente: Math.max(0, ...clientesList.map(c => c.idCliente)) + 1,
      estado: 'Activo', aceptaCredito: false, limiteCredito: 0, creditoUsado: 0,
      calle: '', altura: '', localidad: '', provincia: '' };
    setClientesList(prev => {
      const siguiente = [...prev, cliente];
      guardarClientes(siguiente);
      return siguiente;
    });
    setFormData(prev => ({ ...prev, idCliente: cliente.idCliente, tipoIva: cliente.tipoIva,
      telefonoPedido: cliente.telefono || '' }));
    setFormError('');
  };

  const handleSave = () => {
    const clienteObj = clientesList.find((c) => c.idCliente === formData.idCliente);
    const minimo = ['Mayorista', 'Semanal'].includes(formData.tipoPedido) ? 10 : 1;
    if (!clienteObj || !formData.tipoPedido || !formData.idMedioDePagoCliente || !validarProductos(formData.items, minimo) || !formData.idEmpleado) {
      setFormError(`Seleccioná un cliente y productos con cantidad mínima de ${minimo}.`);
      return;
    }
    if (!formData.fechaEntregaEstimada || formData.fechaEntregaEstimada < formData.fechaEmision || !formData.horaEntregaEstimada || formData.tipoPedido === 'Semanal' && !formData.diaEntregaHabitual) {
      setFormError('Completá la fecha y hora de entrega y los días del pedido semanal.');
      return;
    }

    if (formData.esCanje && !formData.idPedidoOrigen) {
      setFormError('Para registrar un canje es obligatorio asociar un pedido previo del cliente.');
      return;
    }

    const payload = {
      ...formData,
      clienteNombre: clienteObj ? clienteObj.razonSocial : 'Cliente General',
      medioPago: MEDIOS_DE_PAGO.find(m => m.idMedioDePagoCliente === Number(formData.idMedioDePagoCliente))?.descripcion || formData.medioPago || 'Efectivo',
      subtotal: subtotalForm,
      total: totalForm,
      señaExigida: esSinCargo
        ? 0
        : formData.tipoPedido === 'Mayorista'
          ? totalForm * 0.5
          : formData.señaExigida || 0,
    };

    if (isEditing) {
      actualizarPedidos((prev) =>
        prev.map((p) => (p.idComprobantePedidoCliente === selectedPedido.idComprobantePedidoCliente ? { ...payload, idComprobantePedidoCliente: selectedPedido.idComprobantePedidoCliente } : p))
      );
    } else {
      const newId = pedidos.length > 0 ? Math.max(...pedidos.map((p) => p.idComprobantePedidoCliente)) + 1 : 1;
      actualizarPedidos((prev) => [...prev, { ...payload, idComprobantePedidoCliente: newId }]);
    }
    setOpenForm(false);
  };

  const handleRegistrarPagoConfirm = () => {
    if (!idMedioDePagoCliente || !['COMPLETO', 'SENIA'].includes(modoPago)) return;
    const monto = modoPago === 'SENIA' ? montoSenia : saldoPago;
    if (monto <= 0) return;
    const medio = MEDIOS_DE_PAGO.find(m => m.idMedioDePagoCliente === Number(idMedioDePagoCliente))?.descripcion;
    actualizarPedidos((prev) =>
      prev.map((p) => p.idComprobantePedidoCliente === selectedPedido.idComprobantePedidoCliente
        ? {
          ...p,
          señaPagada: Number(p.señaPagada || 0) + monto,
          medioPago: medio || p.medioPago,
        }
        : p)
    );
    setOpenRegistrarPago(false);
    setModoPago('');
  };

  const handleCobrarMinorista = () => {
    if (!idMedioDePagoCliente) return;
    const medio = MEDIOS_DE_PAGO.find(m => m.idMedioDePagoCliente === Number(idMedioDePagoCliente))?.descripcion || selectedPedido.medioPago;
    const saldo = Math.max(0, Number(selectedPedido.total) - Number(selectedPedido.señaPagada || 0));
    saveCobroDraft({
      idCliente: selectedPedido.idCliente,
      idComprobantePedidoCliente: selectedPedido.idComprobantePedidoCliente,
      nroPedido: selectedPedido.nroPedido,
      idMedioDePagoCliente: Number(idMedioDePagoCliente),
      medioPago: medio,
      montoAbonado: saldo,
      concepto: `Cobro pedido ${selectedPedido.nroPedido}`,
      observaciones: '',
    });
    setOpenRegistrarPago(false);
    navigate('comprobantes_pago');
  };

  const handleDeleteConfirm = () => {
    actualizarPedidos((prev) => prev.filter((p) => p.idComprobantePedidoCliente !== selectedPedido.idComprobantePedidoCliente));
    setOpenDelete(false);
  };

  const getStatusChip = (estado) => {
    switch (estado) {
      case 'Finalizado':
        return <Chip label={nombreEstado('Finalizado')} color="success" size="small" sx={{ fontWeight: 700 }} />;
      case 'En Preparación':
        return <Chip label={nombreEstado('En Preparación')} color="info" size="small" sx={{ fontWeight: 700 }} />;
      case 'Pendiente':
        return <Chip label={nombreEstado('Pendiente')} color="warning" size="small" sx={{ fontWeight: 700 }} />;
      case 'Cancelado':
        return <Chip label={nombreEstado('Cancelado')} color="error" size="small" sx={{ fontWeight: 600 }} />;
      default:
        return <Chip label={nombreEstado(estado)} size="small" />;
    }
  };

  if (openForm) return <PedidoFormScreen datos={formData} pedidos={pedidos} clientes={clientesList} onCreateCliente={handleCreateCliente} onIrAClientes={handleIrAClientes}
    onChange={datos => { setFormData(datos); setFormError(''); }} onSave={handleSave} onCancel={() => setOpenForm(false)} error={formError} isEditing={isEditing} subtotal={subtotalForm} total={totalForm} onSelectPresupuesto={handleSelectPresupuesto} />;

  if (openRegistrarPago && selectedPedido?.tipoPedido === 'Minorista') return (<FormPage open={openRegistrarPago} onClose={() => setOpenRegistrarPago(false)} title="Cobrar pedido minorista" actions={<>
          <Button onClick={() => setOpenRegistrarPago(false)}>Cancelar</Button>
          <Button variant="contained" color="success" onClick={handleCobrarMinorista}>Cobrar</Button>
        </>}>
 <FormBlock>
          {selectedPedido && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="body2" color="text.secondary">Pedido</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{selectedPedido.nroPedido}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">Cliente</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{selectedPedido.clienteNombre}</Typography>
              </Box>
              <DetalleItemsVentasTable items={selectedPedido.items || []} readOnly esCanjeOReclamo={selectedPedido.esCanje} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
                Total a cobrar: ${selectedPedido.total.toLocaleString()}
              </Typography>
              <FormControl fullWidth size="small">
                <InputLabel>Medio de Pago</InputLabel>
                <Select size="small" value={idMedioDePagoCliente} label="Medio de Pago" onChange={(e) => setIdMedioDePagoCliente(e.target.value)}>
                  {MEDIOS_DE_PAGO.map((m) => (
                    <MenuItem key={m.idMedioDePagoCliente} value={m.idMedioDePagoCliente}>{m.descripcion}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}
        </FormBlock>
 </FormPage>);
  if (openRegistrarPago) return (<FormPage open={openRegistrarPago} onClose={() => setOpenRegistrarPago(false)} title={<>Registrar Pago / Seña</>} actions={<>
          <Button onClick={() => setOpenRegistrarPago(false)}>Cancelar</Button>
          <Button variant="contained" color="success" onClick={handleRegistrarPagoConfirm}>Confirmar Pago</Button>
        </>}>
<FormBlock>
          {selectedPedido && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="body2">
                Pedido: <strong>{selectedPedido.nroPedido}</strong>
              </Typography>
              <FormControl fullWidth size="small">
                <InputLabel>Tipo de cobro</InputLabel>
                <Select size="small" value={modoPago} label="Tipo de cobro" onChange={(e) => setModoPago(e.target.value)}>
                  <MenuItem value="COMPLETO">Pago completo (${saldoPago.toLocaleString()})</MenuItem>
                  <MenuItem value="SENIA" disabled={Number(selectedPedido.señaPagada || 0) > 0}>Seña 50% (${montoSenia.toLocaleString()})</MenuItem>
                </Select>
              </FormControl>
              {modoPago && <Typography variant="body2" sx={{ fontWeight: 800 }}>
                Monto a cobrar: ${(modoPago === 'SENIA' ? montoSenia : saldoPago).toLocaleString()}
              </Typography>}
              <FormControl fullWidth size="small">
                <InputLabel>Medio de Pago</InputLabel>
                <Select size="small" value={idMedioDePagoCliente} label="Medio de Pago" onChange={(e) => setIdMedioDePagoCliente(e.target.value)}>
                  {MEDIOS_DE_PAGO.map((m) => (
                    <MenuItem key={m.idMedioDePagoCliente} value={m.idMedioDePagoCliente}>{m.descripcion}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}
        </FormBlock>
</FormPage>);
  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShoppingBagOutlinedIcon color="primary" fontSize="large" />
            Pedidos de Clientes
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Administración de órdenes de pedido de clientes (ComprobanteDePedidoCliente).
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" color="warning" startIcon={<ChangeCircleIcon />} onClick={() => handleOpenNewForm('CANJE')}>
            Registrar Canje ($0)
          </Button>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => handleOpenNewForm('REGULAR')}>
            Nuevo Pedido
          </Button>
        </Box>
      </Box>

      {/* Buscador y Filtros */}
      <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: '14px' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por Nro Pedido, Cliente o Domicilio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Grid>
          <Grid item xs={6} md={3.5}>
            <FormControl fullWidth size="small">
              <InputLabel>Tipo de Pedido</InputLabel>
              <Select value={tipoFilter} label="Tipo de Pedido" onChange={(e) => setTipoFilter(e.target.value)}>
                <MenuItem value="TODOS">Todos los Tipos</MenuItem>
                <MenuItem value="MAYORISTA">Mayoristas (Eventos)</MenuItem>
                <MenuItem value="MINORISTA">Minoristas</MenuItem>
                <MenuItem value="SEMANAL">Semanales (Mayoristas)</MenuItem>
                <MenuItem value="CANJE">Canje por Mal Estado ($0)</MenuItem>
                <MenuItem value="DONACION">Donaciones ($0)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={3.5}>
            <FormControl fullWidth size="small">
              <InputLabel>Estado del Pedido</InputLabel>
              <Select value={estadoFilter} label="Estado del Pedido" onChange={(e) => setEstadoFilter(e.target.value)}>
                <MenuItem value="TODOS">Todos los Estados</MenuItem>
                <MenuItem value="PENDIENTE">{nombreEstado('Pendiente')}</MenuItem>
                <MenuItem value="EN PREPARACIÓN">{nombreEstado('En Preparación')}</MenuItem>
                <MenuItem value="FINALIZADO">{nombreEstado('Finalizado')}</MenuItem>
                <MenuItem value="CANCELADO">{nombreEstado('Cancelado')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabla de Pedidos */}
      <TableContainer component={Paper} elevation={1} sx={{ borderRadius: '14px', overflowX: 'auto', width: '100%' }}>
        <Table sx={{ minWidth: 1100 }}>
          <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f8f9fa' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Nro Pedido</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Cliente</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Tipo de Pedido</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Domicilio Entrega</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Fecha Entrega</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Total ($)</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Estado Pedido</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPedidos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No se encontraron pedidos registrados.
                </TableCell>
              </TableRow>
            ) : (
              filteredPedidos.map((pedido) => (
                <TableRow key={pedido.idComprobantePedidoCliente} hover>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {pedido.nroPedido}
                    {pedido.esCanje && (
                      <Chip
                        label={pedido.nroPedidoOrigen ? `CANJE $0 (de ${pedido.nroPedidoOrigen})` : 'CANJE $0'}
                        color="warning"
                        size="small"
                        sx={{ ml: 1, fontWeight: 800 }}
                      />
                    )}
                    {pedido.esDonacion && <Chip label="DONACIÓN" color="secondary" size="small" sx={{ ml: 1, fontWeight: 800 }} />}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{pedido.clienteNombre}</TableCell>
                  <TableCell><Chip label={pedido.tipoPedido} size="small" variant="outlined" /></TableCell>
                  <TableCell>{pedido.calleEntrega ? `${pedido.calleEntrega} ${pedido.alturaEntrega || ''}` : 'Retiro en Local'}</TableCell>
                  <TableCell>{pedido.fechaEntregaEstimada} {pedido.horaEntregaEstimada ? `(${pedido.horaEntregaEstimada}hs)` : ''}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, color: pedido.total === 0 ? 'text.secondary' : '#009246' }}>
                    ${pedido.total.toLocaleString()}
                  </TableCell>
                  <TableCell>{getStatusChip(pedido.estadoPedido)}</TableCell>
                  <TableCell align="center">
                    {pedido.total > 0 && pedido.señaPagada < pedido.total && (
                      <RecordIcon label={pedido.tipoPedido === 'Minorista' ? 'Cobrar' : 'Registrar Pago / Seña'} color="success" onClick={() => handleOpenRegistrarPagoModal(pedido)}>
                        <PriceCheckIcon fontSize="small" />
                      </RecordIcon>
                    )}
                    {!pedido.esCanje && !pedido.esDonacion && (
                      <RecordIcon label="Registrar Canje de este Pedido" color="warning" onClick={() => handleCrearCanjeDePedido(pedido)}>
                        <ChangeCircleIcon fontSize="small" />
                      </RecordIcon>
                    )}
                    <RecordIcon label="Ver Detalle" color="default" onClick={() => handleOpenDetail(pedido)}>
                      <VisibilityOutlinedIcon fontSize="small" />
                    </RecordIcon>
                    <RecordIcon label="Editar Pedido" color="primary" onClick={() => handleOpenEditForm(pedido)}>
                      <EditOutlinedIcon fontSize="small" />
                    </RecordIcon>
                    <RecordIcon label="Eliminar" color="error" onClick={() => handleOpenDelete(pedido)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </RecordIcon>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal Registrar Pago / Seña */}


      {/* Modal Vista Previa Documento Pedido */}
      <Dialog open={openDetail} onClose={() => setOpenDetail(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Vista Previa Comprobante Pedido #{selectedPedido?.nroPedido}
          <IconButton onClick={() => setOpenDetail(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          {selectedPedido && (
            <ComprobanteDocumentWrapper
              tipoDocTitle="Pedido"
              nroDocumento={selectedPedido.nroPedido}
              headerGrid={
                <Grid container spacing={0}>
                  {selectedPedido.esCanje && (
                    <Grid item xs={12} sx={{ p: 1.5, bgcolor: 'rgba(237, 108, 2, 0.12)', borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'warning.dark' }}>
                        CANJE POR MAL ESTADO ($0) — ASOCIADO AL PEDIDO PREVIO: {selectedPedido.nroPedidoOrigen || 'No especificado'}
                      </Typography>
                    </Grid>
                  )}
                  <Grid item xs={12} md={7} sx={{ p: 1.5, borderRight: { md: '1px solid rgba(128,128,128,0.3)' }, borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>CLIENTE:</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{selectedPedido.clienteNombre}</Typography>
                  </Grid>
                  <Grid item xs={12} md={5} sx={{ p: 1.5, borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>FECHA EMISIÓN:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedPedido.fechaEmision}</Typography>
                  </Grid>
                  <Grid item xs={12} md={7} sx={{ p: 1.5, borderRight: { md: '1px solid rgba(128,128,128,0.3)' }, borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>DIRECCIÓN:</Typography>
                    <Typography variant="body2">{selectedPedido.calleEntrega ? `${selectedPedido.calleEntrega} ${selectedPedido.alturaEntrega || ''}, ${selectedPedido.localidadEntrega || 'Trenque Lauquen'}` : 'Retiro en Local'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={5} sx={{ p: 1.5, borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>TELÉFONO:</Typography>
                    <Typography variant="body2">{selectedPedido.telefonoPedido || '-'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={7} sx={{ p: 1.5, borderRight: { md: '1px solid rgba(128,128,128,0.3)' } }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>PARA DESPACHAR A:</Typography>
                    <Typography variant="body2">{selectedPedido.domicilioEntrega || selectedPedido.calleEntrega || 'Retiro en Local'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={5} sx={{ p: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>HORA:</Typography>
                    <Typography variant="body2">{selectedPedido.horaEntregaEstimada ? `${selectedPedido.horaEntregaEstimada}hs` : '-'}</Typography>
                  </Grid>
                </Grid>
              }
              itemsTitle="Por favor suministrar lo siguiente"
              itemsTable={
                <DetalleItemsVentasTable items={selectedPedido.items || []} readOnly esCanjeOReclamo={selectedPedido.esCanje} />
              }
              footerGrid={
                <Grid container spacing={0}>
                  <Grid item xs={12} sm={6} sx={{ p: 1.5, borderRight: '1px solid rgba(128,128,128,0.3)', borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>FECHA DE DESPACHO:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedPedido.fechaEntregaEstimada || '-'}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ p: 1.5, borderRight: '1px solid rgba(128,128,128,0.3)', borderBottom: '1px solid rgba(128,128,128,0.3)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>VENDEDOR:</Typography>
                    <Typography variant="body2">{nombreCatalogo(vendedores, selectedPedido.idEmpleado) || selectedPedido.vendedor || 'Atención en Mostrador'}</Typography>
                  </Grid>
                </Grid>
              }
              observacionesInput={
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>OBSERVACIONES:</Typography>
                  <Typography variant="body2">{selectedPedido.observaciones || 'Sin observaciones.'}</Typography>
                </Box>
              }
              totalLabel="Valor total del pedido:"
              totalAmount={selectedPedido.total}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Box>
            {selectedPedido && !selectedPedido.esCanje && !selectedPedido.esDonacion && (
              <Button
                variant="outlined"
                color="warning"
                startIcon={<ChangeCircleIcon />}
                onClick={() => {
                  setOpenDetail(false);
                  handleCrearCanjeDePedido(selectedPedido);
                }}
              >
                Registrar Canje de este Pedido
              </Button>
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" onClick={() => window.print()}>Imprimir Comprobante</Button>
            <Button variant="outlined" onClick={() => setOpenDetail(false)}>Cerrar</Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Modal Confirmación Eliminación */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>¿Eliminar Pedido?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            ¿Estás seguro de que deseas eliminar el pedido <strong>{selectedPedido?.nroPedido}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={handleDeleteConfirm}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PedidosScreen;
