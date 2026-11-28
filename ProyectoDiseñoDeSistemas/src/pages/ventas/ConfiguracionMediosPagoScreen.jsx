import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PaymentsIcon from '@mui/icons-material/Payments';
import { RecordIcon } from '../../components/shared/ModuleUI';
import { INITIAL_CONFIG_MEDIOS_PAGO } from './mockData';

const FORMULARIO_VACIO = { descripcion: '', detalle: '', activo: true };

export const ConfiguracionMediosPagoScreen = () => {
  const [medios, setMedios] = useState(INITIAL_CONFIG_MEDIOS_PAGO);
  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('TODOS');

  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editando, setEditando] = useState(null);
  const [medioSeleccionado, setMedioSeleccionado] = useState(null);
  const [formData, setFormData] = useState(FORMULARIO_VACIO);
  const [feedback, setFeedback] = useState({ open: false, message: '', severity: 'success' });

  const mediosFiltrados = useMemo(() => {
    const texto = searchTerm.trim().toLowerCase();
    return medios.filter((medio) => {
      const coincideTexto =
        medio.descripcion.toLowerCase().includes(texto) ||
        (medio.detalle || '').toLowerCase().includes(texto);
      const coincideEstado =
        estadoFilter === 'TODOS' ||
        (estadoFilter === 'ACTIVOS' && medio.activo) ||
        (estadoFilter === 'INACTIVOS' && !medio.activo);
      return coincideTexto && coincideEstado;
    });
  }, [medios, searchTerm, estadoFilter]);

  const activos = useMemo(() => medios.filter((m) => m.activo).length, [medios]);

  const avisar = (message, severity = 'success') => setFeedback({ open: true, message, severity });

  const handleNuevo = () => {
    setEditando(null);
    setFormData(FORMULARIO_VACIO);
    setOpenForm(true);
  };

  const handleEditar = (medio) => {
    setEditando(medio);
    setFormData({ descripcion: medio.descripcion, detalle: medio.detalle || '', activo: medio.activo });
    setOpenForm(true);
  };

  const handleGuardar = () => {
    const descripcion = formData.descripcion.trim();
    if (!descripcion) {
      avisar('La descripción del medio de pago es obligatoria.', 'error');
      return;
    }

    if (editando) {
      setMedios((prev) =>
        prev.map((m) =>
          m.idMedioDePagoCliente === editando.idMedioDePagoCliente
            ? { ...m, descripcion, detalle: formData.detalle.trim(), activo: formData.activo }
            : m,
        ),
      );
      avisar(`Medio de pago "${descripcion}" actualizado.`);
    } else {
      const nuevoId = medios.length > 0 ? Math.max(...medios.map((m) => m.idMedioDePagoCliente)) + 1 : 1;
      setMedios((prev) => [
        ...prev,
        { idMedioDePagoCliente: nuevoId, descripcion, detalle: formData.detalle.trim(), activo: formData.activo },
      ]);
      avisar(`Medio de pago "${descripcion}" agregado.`);
    }
    setOpenForm(false);
  };

  const handleToggleActivo = (medio) => {
    const nuevoEstado = !medio.activo;
    setMedios((prev) =>
      prev.map((m) =>
        m.idMedioDePagoCliente === medio.idMedioDePagoCliente ? { ...m, activo: nuevoEstado } : m,
      ),
    );
    avisar(`"${medio.descripcion}" ${nuevoEstado ? 'habilitado' : 'deshabilitado'} para cobros.`);
  };

  const handleAbrirEliminar = (medio) => {
    setMedioSeleccionado(medio);
    setOpenDelete(true);
  };

  const handleEliminar = () => {
    setMedios((prev) =>
      prev.filter((m) => m.idMedioDePagoCliente !== medioSeleccionado.idMedioDePagoCliente),
    );
    avisar(`Medio de pago "${medioSeleccionado.descripcion}" eliminado.`);
    setOpenDelete(false);
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PaymentsIcon color="primary" fontSize="large" />
            Configuración de Medios de Pago
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Habilitá, editá o quitá los medios disponibles para registrar cobros.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleNuevo}
          sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, px: 2.5 }}
        >
          Nuevo Medio de Pago
        </Button>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <Paper elevation={1} sx={{ p: 2, borderRadius: '14px', borderLeft: '5px solid #009246' }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
              Medios Habilitados
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#009246', mt: 0.5 }}>{activos}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Paper elevation={1} sx={{ p: 2, borderRadius: '14px', borderLeft: '5px solid #CE2B37' }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
              Medios Deshabilitados
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#CE2B37', mt: 0.5 }}>{medios.length - activos}</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: '14px' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={7}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por medio de pago o detalle..."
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
          <Grid item xs={12} md={5}>
            <FormControl fullWidth size="small">
              <InputLabel>Filtrar por Estado</InputLabel>
              <Select value={estadoFilter} label="Filtrar por Estado" onChange={(e) => setEstadoFilter(e.target.value)}>
                <MenuItem value="TODOS">Todos los Estados</MenuItem>
                <MenuItem value="ACTIVOS">Habilitados</MenuItem>
                <MenuItem value="INACTIVOS">Deshabilitados</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer component={Paper} elevation={1} sx={{ borderRadius: '14px', overflowX: 'auto', width: '100%' }}>
        <Table sx={{ minWidth: 720 }}>
          <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f8f9fa' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Medio de Pago</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Detalle / Cuenta Asociada</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {mediosFiltrados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No se encontraron medios de pago.
                </TableCell>
              </TableRow>
            ) : (
              mediosFiltrados.map((medio) => (
                <TableRow key={medio.idMedioDePagoCliente} hover>
                  <TableCell sx={{ fontWeight: 700 }}>{medio.descripcion}</TableCell>
                  <TableCell>{medio.detalle || 'Sin detalle'}</TableCell>
                  <TableCell>
                    <Chip
                      label={medio.activo ? 'Habilitado' : 'Deshabilitado'}
                      size="small"
                      color={medio.activo ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <RecordIcon label="Editar medio de pago" color="primary" onClick={() => handleEditar(medio)}>
                      <EditOutlinedIcon fontSize="small" />
                    </RecordIcon>
                    <RecordIcon
                      label={medio.activo ? 'Deshabilitar medio de pago' : 'Habilitar medio de pago'}
                      color={medio.activo ? 'warning' : 'success'}
                      onClick={() => handleToggleActivo(medio)}
                    >
                      {medio.activo ? <BlockOutlinedIcon fontSize="small" /> : <CheckCircleOutlinedIcon fontSize="small" />}
                    </RecordIcon>
                    <RecordIcon label="Eliminar medio de pago" color="error" onClick={() => handleAbrirEliminar(medio)}>
                      <DeleteOutlinedIcon fontSize="small" />
                    </RecordIcon>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openForm} onClose={() => setOpenForm(false)} maxWidth="sm" fullWidth slotProps={{ backdrop: { sx: { backdropFilter: 'blur(4px)' } } }}>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {editando ? 'Editar Medio de Pago' : 'Nuevo Medio de Pago'}
          <IconButton onClick={() => setOpenForm(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Descripción"
                placeholder="Ej. Transferencia Bancaria"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Estado</InputLabel>
                <Select
                  value={formData.activo ? 'ACTIVO' : 'INACTIVO'}
                  label="Estado"
                  onChange={(e) => setFormData({ ...formData, activo: e.target.value === 'ACTIVO' })}
                >
                  <MenuItem value="ACTIVO">Habilitado</MenuItem>
                  <MenuItem value="INACTIVO">Deshabilitado</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Detalle / Cuenta Asociada"
                placeholder="Ej. Terminal POS - Visa / Mastercard"
                value={formData.detalle}
                onChange={(e) => setFormData({ ...formData, detalle: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenForm(false)} color="inherit">Cancelar</Button>
          <Button variant="contained" color="primary" startIcon={<SaveIcon />} onClick={handleGuardar} sx={{ px: 3, fontWeight: 700 }}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDelete} onClose={() => setOpenDelete(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>¿Eliminar Medio de Pago?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            ¿Estás seguro de que deseas eliminar <strong>{medioSeleccionado?.descripcion}</strong> de la configuración?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenDelete(false)} color="inherit">Cancelar</Button>
          <Button color="error" variant="contained" onClick={handleEliminar}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={feedback.open}
        autoHideDuration={3000}
        onClose={() => setFeedback({ ...feedback, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={feedback.severity} variant="filled" onClose={() => setFeedback({ ...feedback, open: false })}>
          {feedback.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ConfiguracionMediosPagoScreen;
