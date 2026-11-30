import { useState, useMemo } from 'react';
import { RecordIcon } from '../../components/shared/ModuleUI';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Chip,
  Grid,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
} from '@mui/material';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import HistoryIcon from '@mui/icons-material/History';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import EventNoteIcon from '@mui/icons-material/EventNote';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';

import { INITIAL_CIERRE_CAJA } from './mockData';

export const CierreCajaScreen = () => {
  const [cajaState, setCajaState] = useState(INITIAL_CIERRE_CAJA);
  const [arqueoInput, setArqueoInput] = useState(cajaState.arqueoEfectivoFisico);
  const [observacionesInput, setObservacionesInput] = useState(cajaState.observaciones);

  // Filtros de historial
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');

  // Modales
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedCierre, setSelectedCierre] = useState(null);
  const [openConfirmCierre, setOpenConfirmCierre] = useState(false);
  const [openConfirmReabrir, setOpenConfirmReabrir] = useState(false);

  // Notificaciones
  const [feedback, setFeedback] = useState({ open: false, message: '', severity: 'success' });

  const notify = (message, severity = 'success') => {
    setFeedback({ open: true, message, severity });
  };

  // Arqueo esperado de Efectivo Físico = FondoInicial + TotalIngresosEfectivo
  const efectivoEsperadoEnCaja = useMemo(() => {
    return (cajaState.fondoInicial || 0) + (cajaState.totalIngresosEfectivo || 0);
  }, [cajaState.fondoInicial, cajaState.totalIngresosEfectivo]);

  // Diferencia en tiempo real
  const diferenciaCalculada = useMemo(() => {
    const contado = parseFloat(arqueoInput) || 0;
    return contado - efectivoEsperadoEnCaja;
  }, [arqueoInput, efectivoEsperadoEnCaja]);

  // Historial filtrado
  const historialFiltrado = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();
    return (cajaState.historialCierres || []).filter((item) => {
      const matchSearch =
        item.fecha.toLowerCase().includes(search) ||
        item.responsable.toLowerCase().includes(search);

      const matchEstado =
        filtroEstado === 'TODOS' ||
        (filtroEstado === 'CUADRADA' && item.diferencia === 0) ||
        (filtroEstado === 'INCONSISTENCIA' && item.diferencia !== 0);

      return matchSearch && matchEstado;
    });
  }, [cajaState.historialCierres, searchTerm, filtroEstado]);

  const handleOpenConfirmCierre = () => {
    if (cajaState.estadoCaja === 'Cerrada') {
      notify('La caja del día de hoy ya se encuentra cerrada.', 'info');
      return;
    }
    setOpenConfirmCierre(true);
  };

  const handleEjecutarCierre = () => {
    const nuevoRegistroHistorial = {
      idCierreCaja: Date.now(),
      fecha: cajaState.fecha,
      responsable: cajaState.responsable,
      fondoInicial: cajaState.fondoInicial,
      totalEfectivo: cajaState.totalIngresosEfectivo,
      totalDebito: cajaState.totalIngresosDebito,
      totalMP: cajaState.totalIngresosMercadoPago,
      totalCuentaDNI: cajaState.totalIngresosCuentaDNI,
      totalVentasDia: cajaState.totalVentasDia,
      arqueoEfectivo: parseFloat(arqueoInput) || 0,
      diferencia: diferenciaCalculada,
      estado: diferenciaCalculada === 0 ? 'Cerrada y Cuadrada' : 'Cerrada con Inconsistencia',
      observaciones: observacionesInput,
    };

    setCajaState((prev) => ({
      ...prev,
      estadoCaja: 'Cerrada',
      arqueoEfectivoFisico: parseFloat(arqueoInput) || 0,
      diferenciaCaja: diferenciaCalculada,
      observaciones: observacionesInput,
      historialCierres: [nuevoRegistroHistorial, ...prev.historialCierres],
    }));

    setOpenConfirmCierre(false);
    notify(
      `Caja diaria cerrada exitosamente. Estado: ${
        diferenciaCalculada === 0 ? 'Cuadrada sin diferencias' : `Con diferencia de $${diferenciaCalculada.toLocaleString()}`
      }`,
      diferenciaCalculada === 0 ? 'success' : 'warning'
    );
  };

  const handleEjecutarReapertura = () => {
    setCajaState((prev) => ({ ...prev, estadoCaja: 'Abierta' }));
    setOpenConfirmReabrir(false);
    notify('Caja diaria reabierta. Ya podés modificar el arqueo y registrar más cobros.', 'info');
  };

  const handleOpenDetailModal = (item) => {
    setSelectedCierre(item);
    setOpenDetail(true);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      {/* Header de la Pantalla */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
            <PointOfSaleIcon color="primary" fontSize="large" />
            Control y Cierre Diario de Caja
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Consolidación de cobros por medio de pago, arqueo físico de efectivo y balance de jornada comercial.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            icon={<EventNoteIcon fontSize="small" />}
            label={`Fecha: ${cajaState.fecha}`}
            variant="outlined"
            sx={{ fontWeight: 600, borderRadius: '10px' }}
          />
          <Chip
            icon={<PersonOutlinedIcon fontSize="small" />}
            label={`Responsable: ${cajaState.responsable}`}
            variant="outlined"
            sx={{ fontWeight: 600, borderRadius: '10px' }}
          />
          <Chip
            icon={cajaState.estadoCaja === 'Abierta' ? <LockOpenIcon /> : <LockIcon />}
            label={`CAJA ${cajaState.estadoCaja.toUpperCase()}`}
            color={cajaState.estadoCaja === 'Abierta' ? 'success' : 'error'}
            sx={{ fontWeight: 800, fontSize: '0.9rem', py: 2, px: 1, borderRadius: '12px' }}
          />
        </Box>
      </Box>

      {/* Grid de Métricas de Cobros y Ventas del Día */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {/* Card 1: Total Facturado Consolidado */}
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: '16px',
              borderLeft: '5px solid #009246',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease-in-out',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Total Facturado Hoy
              </Typography>
              <PointOfSaleIcon sx={{ color: '#009246', fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#009246', my: 0.5 }}>
              ${cajaState.totalVentasDia.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Cobros totales consolidados
            </Typography>
          </Paper>
        </Grid>

        {/* Card 2: Efectivo */}
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: '16px',
              borderLeft: '5px solid #2ECC71',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease-in-out',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Cobrado en Efectivo
              </Typography>
              <AttachMoneyIcon color="success" sx={{ fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#2ECC71', my: 0.5 }}>
              ${cajaState.totalIngresosEfectivo.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Fondo inicial: ${cajaState.fondoInicial.toLocaleString()}
            </Typography>
          </Paper>
        </Grid>

        {/* Card 3: Débito */}
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: '16px',
              borderLeft: '5px solid #1976d2',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease-in-out',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Tarjeta Débito
              </Typography>
              <CreditCardIcon color="primary" sx={{ fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1976d2', my: 0.5 }}>
              ${cajaState.totalIngresosDebito.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Terminal POS procesada
            </Typography>
          </Paper>
        </Grid>

        {/* Card 4: MercadoPago */}
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: '16px',
              borderLeft: '5px solid #0288d1',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease-in-out',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                MercadoPago (QR)
              </Typography>
              <QrCode2Icon color="info" sx={{ fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#0288d1', my: 0.5 }}>
              ${cajaState.totalIngresosMercadoPago.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Billeteras digitales
            </Typography>
          </Paper>
        </Grid>

        {/* Card 5: Cuenta DNI */}
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: '16px',
              borderLeft: '5px solid #9c27b0',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease-in-out',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                Cuenta DNI / App
              </Typography>
              <PhoneIphoneIcon color="secondary" sx={{ fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#9c27b0', my: 0.5 }}>
              ${cajaState.totalIngresosCuentaDNI.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Transferencias QR bancarias
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Panel Interactivo de Arqueo y Conciliación Diaria */}
      <Paper elevation={1} sx={{ p: { xs: 2, md: 3 }, mb: 4, borderRadius: '16px' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
              <ReceiptLongOutlinedIcon color="primary" /> Arqueo Físico y Conciliación de Caja ({cajaState.fecha})
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Compará el cálculo teórico registrado en el sistema con el dinero real contado en el cajón.
            </Typography>
          </Box>
          {cajaState.estadoCaja === 'Cerrada' && (
            <Chip
              icon={<LockIcon />}
              label="Jornada Cerrada"
              color="default"
              size="small"
              sx={{ fontWeight: 700 }}
            />
          )}
        </Box>

        <Grid container spacing={3}>
          {/* Columna Izquierda: Cálculo Teórico */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fafafa'),
              }}
            >
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'text.primary' }}>
                  Cálculo Teórico en Sistema (Efectivo Esperado)
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75 }}>
                  <Typography variant="body2" color="text.secondary">Fondo Inicial de Apertura:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>${cajaState.fondoInicial.toLocaleString()}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75 }}>
                  <Typography variant="body2" color="text.secondary">(+) Cobros en Efectivo del Día:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>${cajaState.totalIngresosEfectivo.toLocaleString()}</Typography>
                </Box>
              </Box>

              <Box sx={{ mt: 2 }}>
                <Divider sx={{ mb: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      Efectivo Teórico Esperado:
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Monto total que debería haber en cajón
                    </Typography>
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#009246' }}>
                    ${efectivoEsperadoEnCaja.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Columna Derecha: Recuento Físico y Diferencia */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'text.primary' }}>
                  Recuento Físico en Cajón de Dinero
                </Typography>
                <TextField
                  label="Efectivo Físico Contado"
                  type="number"
                  fullWidth
                  size="small"
                  disabled={cajaState.estadoCaja === 'Cerrada'}
                  value={arqueoInput}
                  onChange={(e) => setArqueoInput(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    },
                  }}
                  helperText={
                    cajaState.estadoCaja === 'Cerrada'
                      ? 'Caja cerrada. Reabrí la caja para editar el arqueo.'
                      : 'Ingresá el total de billetes y monedas contados.'
                  }
                  sx={{ mb: 2 }}
                />
              </Box>

              {/* Banner de Estado de Diferencia */}
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  bgcolor:
                    diferenciaCalculada === 0
                      ? 'rgba(46, 204, 113, 0.12)'
                      : diferenciaCalculada > 0
                      ? 'rgba(2, 136, 209, 0.12)'
                      : 'rgba(231, 76, 60, 0.12)',
                  border:
                    diferenciaCalculada === 0
                      ? '1px solid rgba(46, 204, 113, 0.35)'
                      : diferenciaCalculada > 0
                      ? '1px solid rgba(2, 136, 209, 0.35)'
                      : '1px solid rgba(231, 76, 60, 0.35)',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {diferenciaCalculada === 0 ? (
                    <CheckCircleOutlineIcon color="success" />
                  ) : diferenciaCalculada > 0 ? (
                    <InfoOutlinedIcon color="info" />
                  ) : (
                    <WarningAmberIcon color="error" />
                  )}
                  <Box>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 700,
                        color:
                          diferenciaCalculada === 0
                            ? 'success.main'
                            : diferenciaCalculada > 0
                            ? 'info.main'
                            : 'error.main',
                      }}
                    >
                      {diferenciaCalculada === 0
                        ? 'Caja Cuadrada'
                        : diferenciaCalculada > 0
                        ? 'Sobrante en Caja'
                        : 'Faltante en Caja'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {diferenciaCalculada === 0
                        ? 'El dinero contado coincide con el sistema.'
                        : diferenciaCalculada > 0
                        ? 'Hay más dinero que el registrado.'
                        : 'Falta dinero respecto al sistema.'}
                    </Typography>
                  </Box>
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color:
                      diferenciaCalculada === 0
                        ? 'success.main'
                        : diferenciaCalculada > 0
                        ? 'info.main'
                        : 'error.main',
                  }}
                >
                  {diferenciaCalculada === 0
                    ? '$0'
                    : `${diferenciaCalculada > 0 ? '+' : ''}$${diferenciaCalculada.toLocaleString()}`}
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Fila Completa: Observaciones */}
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Observaciones del Cierre de Caja"
              fullWidth
              multiline
              rows={2}
              size="small"
              placeholder="Notas aclaratorias, justificación de sobrantes/faltantes o novedades de la jornada..."
              disabled={cajaState.estadoCaja === 'Cerrada'}
              value={observacionesInput}
              onChange={(e) => setObservacionesInput(e.target.value)}
            />
          </Grid>

          {/* Fila Completa: Botonera de Acción */}
          <Grid size={{ xs: 12 }}>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                {cajaState.estadoCaja === 'Cerrada' ? (
                  <Alert severity="info" sx={{ py: 0.5, borderRadius: '8px' }}>
                    Esta caja fue cerrada. Podés reabrirla para ajustes o imprimir su comprobante.
                  </Alert>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    Verificá que el recuento físico sea exacto antes de realizar el cierre diario definitivo.
                  </Typography>
                )}
              </Box>

              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                {cajaState.estadoCaja === 'Cerrada' ? (
                  <>
                    <Button
                      variant="outlined"
                      color="warning"
                      startIcon={<LockOpenIcon />}
                      onClick={() => setOpenConfirmReabrir(true)}
                      sx={{ borderRadius: '10px', fontWeight: 700 }}
                    >
                      Reabrir Caja del Día
                    </Button>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<PrintOutlinedIcon />}
                      onClick={() => {
                        const cierreActual = {
                          idCierreCaja: 'HOY',
                          fecha: cajaState.fecha,
                          responsable: cajaState.responsable,
                          fondoInicial: cajaState.fondoInicial,
                          totalEfectivo: cajaState.totalIngresosEfectivo,
                          totalDebito: cajaState.totalIngresosDebito,
                          totalMP: cajaState.totalIngresosMercadoPago,
                          totalCuentaDNI: cajaState.totalIngresosCuentaDNI,
                          totalVentasDia: cajaState.totalVentasDia,
                          arqueoEfectivo: parseFloat(arqueoInput) || 0,
                          diferencia: diferenciaCalculada,
                          estado: diferenciaCalculada === 0 ? 'Cerrada y Cuadrada' : 'Cerrada con Inconsistencia',
                          observaciones: observacionesInput,
                        };
                        handleOpenDetailModal(cierreActual);
                      }}
                      sx={{ borderRadius: '10px', fontWeight: 700 }}
                    >
                      Imprimir Comprobante
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="contained"
                    color="primary"
                    size="medium"
                    startIcon={<LockIcon />}
                    onClick={handleOpenConfirmCierre}
                    sx={{
                      borderRadius: '10px',
                      fontWeight: 700,
                      px: 3,
                      boxShadow: '0 4px 12px rgba(0, 146, 70, 0.25)',
                    }}
                  >
                    Realizar Cierre de Caja Diaria
                  </Button>
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Historial de Cierres de Caja */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
              <HistoryIcon color="primary" /> Historial de Cierres Registrados
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Auditoría y consulta histórica de cierres de caja de jornadas anteriores.
            </Typography>
          </Box>
        </Box>

        {/* Barra de Búsqueda y Filtros */}
        <Paper elevation={1} sx={{ p: 2, mb: 2.5, borderRadius: '14px' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Buscar cierre por fecha (ej. 2026-09-23) o cajero responsable..."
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
            <Grid size={{ xs: 12, md: 5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Filtrar por Estado de Arqueo</InputLabel>
                <Select
                  value={filtroEstado}
                  label="Filtrar por Estado de Arqueo"
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <MenuItem value="TODOS">Todos los Cierres</MenuItem>
                  <MenuItem value="CUADRADA">Cajas Cuadradas ($0)</MenuItem>
                  <MenuItem value="INCONSISTENCIA">Con Diferencia (Faltante / Sobrante)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Tabla de Historial */}
        <TableContainer component={Paper} elevation={1} sx={{ borderRadius: '16px', overflowX: 'auto', width: '100%' }}>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead sx={{ bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f8f9fa') }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Fecha</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Responsable</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Efectivo</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Débito</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>MercadoPago</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Cuenta DNI</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Total Facturado</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Diferencia</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {historialFiltrado.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      No se encontraron registros de cierres con los filtros aplicados.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                historialFiltrado.map((row) => (
                  <TableRow key={row.idCierreCaja} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{row.fecha}</TableCell>
                    <TableCell>{row.responsable}</TableCell>
                    <TableCell align="right">${row.totalEfectivo.toLocaleString()}</TableCell>
                    <TableCell align="right">${row.totalDebito.toLocaleString()}</TableCell>
                    <TableCell align="right">${row.totalMP.toLocaleString()}</TableCell>
                    <TableCell align="right">${row.totalCuentaDNI.toLocaleString()}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: '#009246' }}>
                      ${row.totalVentasDia.toLocaleString()}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 700,
                        color:
                          row.diferencia === 0
                            ? 'success.main'
                            : row.diferencia > 0
                            ? 'info.main'
                            : 'error.main',
                      }}
                    >
                      {row.diferencia === 0
                        ? '$0'
                        : `${row.diferencia > 0 ? '+' : ''}$${row.diferencia.toLocaleString()}`}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={row.diferencia === 0 ? <CheckCircleOutlineIcon /> : <WarningAmberIcon />}
                        label={row.estado}
                        color={row.diferencia === 0 ? 'success' : 'warning'}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <RecordIcon
                        label="Ver Comprobante de Cierre"
                        color="default"
                        onClick={() => handleOpenDetailModal(row)}
                      >
                        <VisibilityOutlinedIcon fontSize="small" />
                      </RecordIcon>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Modal: Confirmación de Cierre de Caja */}
      <Dialog
        open={openConfirmCierre}
        onClose={() => setOpenConfirmCierre(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ backdrop: { sx: { backdropFilter: 'blur(6px)' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LockIcon color="primary" /> Confirmar Cierre Diario de Caja
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Estás por consolidar el cierre de la jornada comercial correspondiente a la fecha <strong>{cajaState.fecha}</strong>.
          </Typography>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: '10px', mb: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fafafa' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="caption" color="text.secondary">Total Facturado del Día:</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>${cajaState.totalVentasDia.toLocaleString()}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="caption" color="text.secondary">Efectivo Físico Esperado:</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>${efectivoEsperadoEnCaja.toLocaleString()}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="caption" color="text.secondary">Efectivo Contado en Cajón:</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>${(parseFloat(arqueoInput) || 0).toLocaleString()}</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>Diferencia de Arqueo:</Typography>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 800,
                  color:
                    diferenciaCalculada === 0
                      ? 'success.main'
                      : diferenciaCalculada > 0
                      ? 'info.main'
                      : 'error.main',
                }}
              >
                {diferenciaCalculada === 0
                  ? '$0 (Cuadrada)'
                  : `${diferenciaCalculada > 0 ? '+' : ''}$${diferenciaCalculada.toLocaleString()}`}
              </Typography>
            </Box>
          </Paper>

          {diferenciaCalculada !== 0 && (
            <Alert severity="warning" sx={{ mb: 1, borderRadius: '8px' }}>
              {diferenciaCalculada > 0
                ? 'Existe un sobrante de dinero en el arqueo físico.'
                : 'Existe un faltante de dinero respecto al sistema.'}
            </Alert>
          )}

          <Typography variant="caption" color="text.secondary">
            Una vez cerrada, la jornada quedará archivada en el historial para auditoría.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenConfirmCierre(false)} color="inherit">
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<LockIcon />}
            onClick={handleEjecutarCierre}
            sx={{ fontWeight: 700 }}
          >
            Confirmar Cierre
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal: Confirmación de Reapertura */}
      <Dialog
        open={openConfirmReabrir}
        onClose={() => setOpenConfirmReabrir(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ backdrop: { sx: { backdropFilter: 'blur(6px)' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LockOpenIcon color="warning" /> Reabrir Caja Diaria
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            ¿Confirmás la reapertura de la caja correspondiente al <strong>{cajaState.fecha}</strong>?
          </Typography>
          <Alert severity="info" sx={{ borderRadius: '8px' }}>
            Al reabrir la caja podrás modificar el arqueo físico y continuar registrando cobros comerciales.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenConfirmReabrir(false)} color="inherit">
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="warning"
            startIcon={<LockOpenIcon />}
            onClick={handleEjecutarReapertura}
            sx={{ fontWeight: 700 }}
          >
            Reabrir Caja
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal: Comprobante / Detalle de Cierre */}
      <Dialog
        open={openDetail}
        onClose={() => setOpenDetail(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{ backdrop: { sx: { backdropFilter: 'blur(6px)' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ReceiptLongOutlinedIcon color="primary" />
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Comprobante de Cierre Diario de Caja
              </Typography>
              <Typography variant="caption" color="text.secondary">
                PastaFab ERP • Control de Tesorería y Ventas
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setOpenDetail(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {selectedCierre && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Encabezado del comprobante */}
              <Paper variant="outlined" sx={{ p: 2, borderRadius: '12px', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#fafafa' }}>
                <Grid container spacing={1}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Fecha de Cierre:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedCierre.fecha}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Responsable / Cajero:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedCierre.responsable}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Fondo Inicial de Caja:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>${selectedCierre.fondoInicial.toLocaleString()}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Estado del Arqueo:</Typography>
                    <Chip
                      label={selectedCierre.estado}
                      color={selectedCierre.diferencia === 0 ? 'success' : 'warning'}
                      size="small"
                      sx={{ fontWeight: 700, mt: 0.25 }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* Detalle de Medios de Pago */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  Desglose de Cobros por Medio de Pago:
                </Typography>
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '10px' }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f8f9fa' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Medio de Pago</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Total Recaudado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>Efectivo Cobrado</TableCell>
                        <TableCell align="right">${selectedCierre.totalEfectivo.toLocaleString()}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Tarjetas Débito (POS)</TableCell>
                        <TableCell align="right">${selectedCierre.totalDebito.toLocaleString()}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>MercadoPago (QR Digital)</TableCell>
                        <TableCell align="right">${selectedCierre.totalMP.toLocaleString()}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Cuenta DNI / App</TableCell>
                        <TableCell align="right">${selectedCierre.totalCuentaDNI.toLocaleString()}</TableCell>
                      </TableRow>
                      <TableRow sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0,146,70,0.1)' : 'rgba(0,146,70,0.06)' }}>
                        <TableCell sx={{ fontWeight: 800 }}>Total Ventas Consolidadas</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, color: '#009246' }}>
                          ${selectedCierre.totalVentasDia.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              {/* Balance de Arqueo Físico */}
              <Paper variant="outlined" sx={{ p: 2, borderRadius: '10px' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  Balance del Arqueo de Efectivo:
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Efectivo Teórico Esperado (Fondo + Cobros):</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    ${((selectedCierre.fondoInicial || 0) + (selectedCierre.totalEfectivo || 0)).toLocaleString()}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Efectivo Físico Contado:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    ${(selectedCierre.arqueoEfectivo || 0).toLocaleString()}
                  </Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Diferencia Final:</Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 800,
                      color:
                        selectedCierre.diferencia === 0
                          ? 'success.main'
                          : selectedCierre.diferencia > 0
                          ? 'info.main'
                          : 'error.main',
                    }}
                  >
                    {selectedCierre.diferencia === 0
                      ? '$0 (Sin discrepancias)'
                      : `${selectedCierre.diferencia > 0 ? 'Sobrante +' : 'Faltante -'}$${Math.abs(selectedCierre.diferencia).toLocaleString()}`}
                  </Typography>
                </Box>
              </Paper>

              {/* Observaciones registradas */}
              {selectedCierre.observaciones && (
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ fontWeight: 700 }}>
                    Observaciones Registradas:
                  </Typography>
                  <Typography variant="body2" sx={{ fontStyle: 'italic', bgcolor: 'action.hover', p: 1, borderRadius: '6px' }}>
                    &ldquo;{selectedCierre.observaciones}&rdquo;
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            startIcon={<PrintOutlinedIcon />}
            onClick={() => window.print()}
            sx={{ fontWeight: 700 }}
          >
            Imprimir Comprobante
          </Button>
          <Button variant="contained" onClick={() => setOpenDetail(false)} sx={{ fontWeight: 700 }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notificaciones Snackbar */}
      <Snackbar
        open={feedback.open}
        autoHideDuration={4000}
        onClose={() => setFeedback({ ...feedback, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={feedback.severity}
          variant="filled"
          onClose={() => setFeedback({ ...feedback, open: false })}
          sx={{ borderRadius: '10px', fontWeight: 600 }}
        >
          {feedback.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CierreCajaScreen;
