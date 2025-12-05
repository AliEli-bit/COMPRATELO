import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    CircularProgress,
    Alert,
    IconButton,
    Avatar,
    TextField,
    Tabs,
    Tab,
    Box,
} from '@mui/material';
import {
    PhotoCamera,
    Delete as DeleteIcon,
    Close as CloseIcon,
    Edit as EditIcon,
    Save as SaveIcon,
} from '@mui/icons-material';
import axios from '../../../config/axios';

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ paddingTop: '20px' }}>
        {value === index && children}
    </div>
);

const PerfilProveedorCompleto = ({ open, onClose, proveedorId }) => {
    const [loading, setLoading] = useState(false);
    const [proveedor, setProveedor] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        telefono: '',
        direccion: '',
        tipoServicio: '',
        representante: {
            nombre: '',
            ci: ''
        }
    });

    useEffect(() => {
        if (open && proveedorId) {
            fetchProveedor();
        }
    }, [open, proveedorId]);

    const fetchProveedor = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/proveedores/${proveedorId}`);
            setProveedor(response.data);
            setFormData({
                nombre: response.data.nombre || '',
                telefono: response.data.telefono || '',
                direccion: response.data.direccion || '',
                tipoServicio: response.data.tipoServicio || '',
                representante: {
                    nombre: response.data.representante?.nombre || '',
                    ci: response.data.representante?.ci || ''
                }
            });
        } catch (error) {
            console.error('Error al cargar proveedor:', error);
            setError('Error al cargar la información del proveedor');
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validar que sea una imagen
            if (!file.type.startsWith('image/')) {
                setError('Por favor selecciona un archivo de imagen válido');
                return;
            }

            // Validar tamaño (máximo 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError('La imagen no debe superar los 5MB');
                return;
            }

            setSelectedFile(file);
            setError(null);

            // Crear preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUploadImage = async () => {
        if (!selectedFile) {
            setError('Por favor selecciona una imagen');
            return;
        }

        try {
            setUploading(true);
            setError(null);
            setSuccess(null);

            const formData = new FormData();
            formData.append('imagen', selectedFile);

            const response = await axios.post(`/proveedores/${proveedorId}/imagen`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setProveedor(response.data);
            setSuccess('Imagen subida correctamente');
            setSelectedFile(null);
            setPreviewUrl(null);

            // Limpiar el mensaje de éxito después de 3 segundos
            setTimeout(() => {
                setSuccess(null);
            }, 3000);
        } catch (error) {
            console.error('Error al subir imagen:', error);
            setError(error.response?.data?.message || 'Error al subir la imagen');
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteImage = async (publicId) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar esta imagen?')) {
            return;
        }

        try {
            setLoading(true);
            setError(null);

            await axios.delete(`/proveedores/${proveedorId}/imagen/${publicId}`);

            // Actualizar el estado local
            setProveedor(prev => ({
                ...prev,
                imagenes: prev.imagenes.filter(img => img.public_id !== publicId)
            }));

            setSuccess('Imagen eliminada correctamente');

            // Limpiar el mensaje de éxito después de 3 segundos
            setTimeout(() => {
                setSuccess(null);
            }, 3000);
        } catch (error) {
            console.error('Error al eliminar imagen:', error);
            setError(error.response?.data?.message || 'Error al eliminar la imagen');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProveedor = async () => {
        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            const response = await axios.put(`/proveedores/${proveedorId}`, formData);
            setProveedor(response.data);
            setSuccess('Datos actualizados correctamente');
            setEditMode(false);

            setTimeout(() => {
                setSuccess(null);
            }, 3000);
        } catch (error) {
            console.error('Error al actualizar proveedor:', error);
            setError(error.response?.data?.message || 'Error al actualizar los datos');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('representante.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                representante: {
                    ...prev.representante,
                    [field]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleClose = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setError(null);
        setSuccess(null);
        setEditMode(false);
        setTabValue(0);
        onClose();
    };

    const getProfileImage = () => {
        if (proveedor?.imagenes && proveedor.imagenes.length > 0) {
            return proveedor.imagenes[0].url;
        }
        return null;
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '16px',
                    minHeight: '600px'
                }
            }}
        >
            <DialogTitle sx={{ pb: 2, pt: 3 }}>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Avatar
                            src={getProfileImage()}
                            alt={proveedor?.nombre}
                            sx={{ width: 64, height: 64, border: '3px solid #9333ea' }}
                        >
                            {proveedor?.nombre?.charAt(0)}
                        </Avatar>
                        <div>
                            <span className="text-2xl font-bold text-gray-900">Mi Perfil</span>
                            <p className="text-sm text-gray-500 mt-1">{proveedor?.nombre}</p>
                        </div>
                    </div>
                    <IconButton onClick={handleClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </div>
            </DialogTitle>

            <DialogContent sx={{ px: 4, py: 3 }}>
                {loading && !proveedor ? (
                    <div className="flex justify-center items-center py-8">
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        {error && (
                            <Alert severity="error" onClose={() => setError(null)} className="mb-4">
                                {error}
                            </Alert>
                        )}

                        {success && (
                            <Alert severity="success" onClose={() => setSuccess(null)} className="mb-4">
                                {success}
                            </Alert>
                        )}

                        <Tabs
                            value={tabValue}
                            onChange={(e, newValue) => setTabValue(newValue)}
                            sx={{
                                borderBottom: 1,
                                borderColor: 'divider',
                                mb: 3
                            }}
                        >
                            <Tab label="Información" sx={{ fontSize: '15px', fontWeight: 500 }} />
                            <Tab label="Foto de Perfil" sx={{ fontSize: '15px', fontWeight: 500 }} />
                        </Tabs>

                        {/* Tab 1: Información del Proveedor */}
                        <TabPanel value={tabValue} index={0}>
                            <div className="space-y-5">
                                <div className="flex justify-end mb-6">
                                    {!editMode ? (
                                        <Button
                                            startIcon={<EditIcon />}
                                            onClick={() => setEditMode(true)}
                                            variant="contained"
                                            sx={{
                                                bgcolor: '#9333ea',
                                                '&:hover': { bgcolor: '#7e22ce' },
                                                textTransform: 'none',
                                                px: 3,
                                                py: 1
                                            }}
                                        >
                                            Editar Información
                                        </Button>
                                    ) : (
                                        <div className="flex gap-3">
                                            <Button
                                                onClick={() => {
                                                    setEditMode(false);
                                                    // Restaurar datos originales
                                                    setFormData({
                                                        nombre: proveedor.nombre || '',
                                                        telefono: proveedor.telefono || '',
                                                        direccion: proveedor.direccion || '',
                                                        tipoServicio: proveedor.tipoServicio || '',
                                                        representante: {
                                                            nombre: proveedor.representante?.nombre || '',
                                                            ci: proveedor.representante?.ci || ''
                                                        }
                                                    });
                                                }}
                                                variant="outlined"
                                                sx={{ textTransform: 'none', px: 3 }}
                                            >
                                                Cancelar
                                            </Button>
                                            <Button
                                                startIcon={<SaveIcon />}
                                                onClick={handleUpdateProveedor}
                                                variant="contained"
                                                disabled={loading}
                                                sx={{
                                                    bgcolor: '#16a34a',
                                                    '&:hover': { bgcolor: '#15803d' },
                                                    textTransform: 'none',
                                                    px: 3
                                                }}
                                            >
                                                Guardar Cambios
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <TextField
                                        fullWidth
                                        label="Nombre de la Tienda"
                                        name="nombre"
                                        value={formData.nombre}
                                        onChange={handleInputChange}
                                        disabled={!editMode}
                                        variant="outlined"
                                        sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                    />

                                    <TextField
                                        fullWidth
                                        label="NIT"
                                        value={proveedor?.nit || ''}
                                        disabled
                                        variant="outlined"
                                        helperText="El NIT no se puede modificar"
                                        sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        value={proveedor?.email || ''}
                                        disabled
                                        variant="outlined"
                                        helperText="El email no se puede modificar"
                                        sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                    />

                                    <TextField
                                        fullWidth
                                        label="Teléfono"
                                        name="telefono"
                                        value={formData.telefono}
                                        onChange={handleInputChange}
                                        disabled={!editMode}
                                        variant="outlined"
                                        sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                    />
                                </div>

                                <TextField
                                    fullWidth
                                    label="Dirección"
                                    name="direccion"
                                    value={formData.direccion}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    multiline
                                    rows={3}
                                    sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                />

                                <TextField
                                    fullWidth
                                    label="Tipo de Servicio"
                                    name="tipoServicio"
                                    value={formData.tipoServicio}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                />

                                <div className="border-t border-gray-200 pt-6 mt-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-5">
                                        Información del Representante
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <TextField
                                            fullWidth
                                            label="Nombre del Representante"
                                            name="representante.nombre"
                                            value={formData.representante.nombre}
                                            onChange={handleInputChange}
                                            disabled={!editMode}
                                            variant="outlined"
                                            sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                        />

                                        <TextField
                                            fullWidth
                                            label="CI del Representante"
                                            name="representante.ci"
                                            value={formData.representante.ci}
                                            onChange={handleInputChange}
                                            disabled={!editMode}
                                            variant="outlined"
                                            sx={{ '& .MuiInputBase-root': { borderRadius: '8px' } }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </TabPanel>

                        {/* Tab 2: Foto de Perfil */}
                        <TabPanel value={tabValue} index={1}>
                            <div className="space-y-6">
                                {/* Imágenes actuales */}
                                {proveedor?.imagenes && proveedor.imagenes.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">
                                            Foto de perfil actual
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            {proveedor.imagenes.map((imagen, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={imagen.url}
                                                        alt={`Imagen ${index + 1}`}
                                                        className="w-full h-48 object-cover rounded-lg"
                                                    />
                                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-lg flex items-center justify-center">
                                                        <IconButton
                                                            onClick={() => handleDeleteImage(imagen.public_id)}
                                                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                                            style={{ color: 'white' }}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Subir nueva imagen */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">
                                        {proveedor?.imagenes?.length > 0 ? 'Cambiar foto de perfil' : 'Agregar foto de perfil'}
                                    </h3>

                                    <div className="flex flex-col items-center space-y-4">
                                        {/* Preview de la imagen seleccionada */}
                                        {previewUrl ? (
                                            <div className="relative">
                                                <img
                                                    src={previewUrl}
                                                    alt="Preview"
                                                    className="w-64 h-64 object-cover rounded-lg"
                                                />
                                                <IconButton
                                                    onClick={() => {
                                                        setSelectedFile(null);
                                                        setPreviewUrl(null);
                                                    }}
                                                    className="absolute top-2 right-2 bg-white"
                                                    size="small"
                                                >
                                                    <CloseIcon />
                                                </IconButton>
                                            </div>
                                        ) : (
                                            <div className="w-64 h-64 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                                                <PhotoCamera className="w-16 h-16 text-gray-400" />
                                            </div>
                                        )}

                                        {/* Botón para seleccionar archivo */}
                                        <input
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                            id="image-upload-input"
                                            type="file"
                                            onChange={handleFileSelect}
                                        />
                                        <label htmlFor="image-upload-input">
                                            <Button
                                                variant="outlined"
                                                component="span"
                                                startIcon={<PhotoCamera />}
                                            >
                                                Seleccionar Imagen
                                            </Button>
                                        </label>

                                        {/* Botón para subir */}
                                        {selectedFile && (
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                onClick={handleUploadImage}
                                                disabled={uploading}
                                                startIcon={uploading ? <CircularProgress size={20} /> : <PhotoCamera />}
                                            >
                                                {uploading ? 'Subiendo...' : 'Subir Imagen'}
                                            </Button>
                                        )}
                                    </div>

                                    <p className="text-xs text-gray-500 mt-2 text-center">
                                        Formatos permitidos: JPG, PNG, GIF, WEBP. Tamaño máximo: 5MB
                                    </p>
                                </div>
                            </div>
                        </TabPanel>
                    </>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={handleClose} color="primary">
                    Cerrar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PerfilProveedorCompleto;
