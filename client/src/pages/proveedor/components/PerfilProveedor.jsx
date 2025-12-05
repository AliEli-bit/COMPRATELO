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
} from '@mui/material';
import {
    PhotoCamera,
    Delete as DeleteIcon,
    Close as CloseIcon,
} from '@mui/icons-material';
import axios from '../../../config/axios';

const PerfilProveedor = ({ open, onClose, proveedorId }) => {
    const [loading, setLoading] = useState(false);
    const [proveedor, setProveedor] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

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

    const handleClose = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setError(null);
        setSuccess(null);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <div className="flex justify-between items-center">
                    <span>Foto de Perfil</span>
                    <IconButton onClick={handleClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </div>
            </DialogTitle>

            <DialogContent>
                {loading && !proveedor ? (
                    <div className="flex justify-center items-center py-8">
                        <CircularProgress />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {error && (
                            <Alert severity="error" onClose={() => setError(null)}>
                                {error}
                            </Alert>
                        )}

                        {success && (
                            <Alert severity="success" onClose={() => setSuccess(null)}>
                                {success}
                            </Alert>
                        )}

                        {/* Imágenes actuales */}
                        {proveedor?.imagenes && proveedor.imagenes.length > 0 && (
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-3">
                                    Imágenes actuales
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
                                Agregar nueva imagen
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

export default PerfilProveedor;
