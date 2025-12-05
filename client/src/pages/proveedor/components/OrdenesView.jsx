import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Menu,
  MenuItem,
  Box,
  Grid,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Person as PersonIcon,
  Navigation as NavigationIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const OrdenesView = ({ open, onClose }) => {
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOrden, setSelectedOrden] = useState(null);
  const [detallesOpen, setDetallesOpen] = useState(false);
  const [ordenDetalles, setOrdenDetalles] = useState(null);

  const fetchOrdenes = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ordenes/proveedor`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Error al cargar las órdenes');
      const data = await response.json();
      setOrdenes(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchOrdenes();
    }
  }, [open]);

  const getEstadoColor = (estado) => {
    const colores = {
      pendiente: 'warning',
      procesando: 'info',
      completado: 'success',
      fallido: 'error',
      reembolsado: 'default',
      enviado: 'success'
    };
    return colores[estado] || 'default';
  };

  const handleMenuClick = (event, orden) => {
    setAnchorEl(event.currentTarget);
    setSelectedOrden(orden);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedOrden(null);
  };

  const handleVerDetalles = (orden) => {
    setOrdenDetalles(orden);
    setDetallesOpen(true);
  };

  const handleCerrarDetalles = () => {
    setDetallesOpen(false);
    setOrdenDetalles(null);
  };

  const handleAbrirMaps = (orden) => {
    if (orden.direccionEnvio?.coordenadas?.coordinates) {
      const [lat, lng] = orden.direccionEnvio.coordenadas.coordinates;
      // Abrir Google Maps con las coordenadas
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      window.open(url, '_blank');
    } else {
      alert('No hay coordenadas disponibles para esta orden');
    }
  };

  const handleCambiarEstadoEnvio = async (nuevoEstado, orden = null) => {
    const ordenAActualizar = orden || selectedOrden;
    if (!ordenAActualizar) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ordenes/${ordenAActualizar._id}/estado-envio`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ nuevoEstado })
      });
      if (!response.ok) throw new Error('Error al actualizar el estado');
      await fetchOrdenes();
      handleMenuClose();
    } catch (err) {
      alert('No se pudo actualizar el estado de envío');
      handleMenuClose();
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <DialogContent>
          <div className="flex justify-center items-center h-64">
            <CircularProgress />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <DialogContent>
          <Alert severity="error">{error}</Alert>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle className="flex justify-between items-center">
        <Typography variant="h6">Órdenes de Compra</Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Número de Orden</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Estado Pago</TableCell>
                <TableCell>Estado Envío</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ordenes.map((orden) => (
                <TableRow key={orden._id}>
                  <TableCell>{orden.numeroOrden}</TableCell>
                  <TableCell>
                    {format(new Date(orden.createdAt), 'PPP', { locale: es })}
                  </TableCell>
                  <TableCell>
                    {orden.datosContacto?.nombre || 'N/A'}
                  </TableCell>
                  <TableCell>${orden.total.toFixed(2)}</TableCell>
                  <TableCell>
                    <Chip
                      label={orden.estadoPago}
                      color={getEstadoColor(orden.estadoPago)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={orden.estadoEnvio}
                      color={getEstadoColor(orden.estadoEnvio)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<InfoIcon />}
                        onClick={() => handleVerDetalles(orden)}
                      >
                        Ver detalles
                      </Button>
                      {orden.estadoEnvio !== 'enviado' && orden.estadoEnvio !== 'entregado' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={(e) => handleMenuClick(e, orden)}
                        >
                          Cambiar estado
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          {selectedOrden && selectedOrden.estadoEnvio === 'pendiente' && (
            <MenuItem onClick={() => handleCambiarEstadoEnvio('procesando')}>Procesando</MenuItem>
          )}
          {selectedOrden && selectedOrden.estadoEnvio === 'procesando' && (
            <MenuItem onClick={() => handleCambiarEstadoEnvio('enviado')}>Enviado</MenuItem>
          )}
        </Menu>
      </DialogContent>

      {/* Diálogo de Detalles de Orden */}
      {ordenDetalles && (
        <Dialog
          open={detallesOpen}
          onClose={handleCerrarDetalles}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                Detalles de Orden {ordenDetalles.numeroOrden}
              </Typography>
              <IconButton onClick={handleCerrarDetalles} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              {/* Información del Cliente */}
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon /> Información del Cliente
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon fontSize="small" color="action" />
                    <Typography>
                      <strong>Nombre:</strong> {ordenDetalles.datosContacto?.nombre || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography>
                      <strong>Teléfono:</strong> {ordenDetalles.datosContacto?.telefono || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon fontSize="small" color="action" />
                    <Typography>
                      <strong>Email:</strong> {ordenDetalles.datosContacto?.email || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Dirección de Envío */}
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationIcon /> Dirección de Envío
              </Typography>
              <Box sx={{ mb: 2 }}>
                {ordenDetalles.direccionEnvio ? (
                  <>
                    <Typography>
                      {ordenDetalles.direccionEnvio.calle || 'Dirección no especificada'}
                    </Typography>
                    <Typography>
                      {ordenDetalles.direccionEnvio.ciudad}, {ordenDetalles.direccionEnvio.estado}
                    </Typography>
                    <Typography>
                      CP: {ordenDetalles.direccionEnvio.codigoPostal}, {ordenDetalles.direccionEnvio.pais}
                    </Typography>
                    {ordenDetalles.direccionEnvio.coordenadas?.coordinates && (
                      <Box sx={{ mt: 2 }}>
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<NavigationIcon />}
                          onClick={() => handleAbrirMaps(ordenDetalles)}
                          fullWidth
                        >
                          Abrir en Google Maps (Navegar)
                        </Button>
                        <Typography variant="caption" display="block" sx={{ mt: 1, textAlign: 'center' }}>
                          Lat: {ordenDetalles.direccionEnvio.coordenadas.coordinates[0].toFixed(6)},
                          Lng: {ordenDetalles.direccionEnvio.coordenadas.coordinates[1].toFixed(6)}
                        </Typography>
                      </Box>
                    )}
                  </>
                ) : (
                  <Typography color="text.secondary">Dirección no disponible</Typography>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Productos */}
              <Typography variant="h6" gutterBottom>Productos</Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Producto</TableCell>
                      <TableCell align="right">Cantidad</TableCell>
                      <TableCell align="right">Precio Unit.</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ordenDetalles.items?.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.nombre}</TableCell>
                        <TableCell align="right">{item.cantidad}</TableCell>
                        <TableCell align="right">${item.precioUnitario.toFixed(2)}</TableCell>
                        <TableCell align="right">${item.subtotal.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3} align="right"><strong>Total:</strong></TableCell>
                      <TableCell align="right"><strong>${ordenDetalles.total.toFixed(2)}</strong></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Estados */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Estado de Pago</Typography>
                  <Chip
                    label={ordenDetalles.estadoPago}
                    color={getEstadoColor(ordenDetalles.estadoPago)}
                    sx={{ mt: 0.5 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Estado de Envío</Typography>
                  <Chip
                    label={ordenDetalles.estadoEnvio}
                    color={getEstadoColor(ordenDetalles.estadoEnvio)}
                    sx={{ mt: 0.5 }}
                  />
                </Grid>
              </Grid>

              {/* Botones de Acción */}
              {ordenDetalles.estadoEnvio !== 'enviado' && ordenDetalles.estadoEnvio !== 'entregado' && (
                <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                  {ordenDetalles.estadoEnvio === 'pendiente' && (
                    <Button
                      variant="contained"
                      color="info"
                      onClick={async () => {
                        await handleCambiarEstadoEnvio('procesando', ordenDetalles);
                        handleCerrarDetalles();
                      }}
                      fullWidth
                    >
                      Marcar como Procesando
                    </Button>
                  )}
                  {ordenDetalles.estadoEnvio === 'procesando' && (
                    <Button
                      variant="contained"
                      color="success"
                      onClick={async () => {
                        await handleCambiarEstadoEnvio('enviado', ordenDetalles);
                        handleCerrarDetalles();
                      }}
                      fullWidth
                    >
                      Marcar como Enviado
                    </Button>
                  )}
                </Box>
              )}
            </Box>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  );
};

export default OrdenesView;