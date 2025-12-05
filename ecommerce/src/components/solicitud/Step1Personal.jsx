import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MapPin } from 'lucide-react';
import api from '../../lib/api';

const Step1Personal = ({ formData, handleChange, nextStep }) => {
    const [loadingUser, setLoadingUser] = useState(true);
    const [showMap, setShowMap] = useState(false);
    const [mapLocation, setMapLocation] = useState(null);

    useEffect(() => {
        // Obtener datos del usuario logueado
        const fetchUserData = async () => {
            try {
                const response = await api.get('/usuarios/perfil');
                console.log('Datos del usuario:', response.data);
                if (response.data && response.data.nombre) {
                    handleChange('datosPersonales', 'nombre', response.data.nombre);
                }
            } catch (error) {
                console.error('Error al obtener datos del usuario:', error);
            } finally {
                setLoadingUser(false);
            }
        };

        fetchUserData();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        const { nombre, carneIdentidad, ubicacion } = formData.datosPersonales;

        if (!nombre || !carneIdentidad) {
            alert('Por favor completa todos los campos obligatorios');
            return;
        }

        if (!ubicacion || !ubicacion.latitud || !ubicacion.longitud) {
            alert('Por favor selecciona tu ubicación en el mapa');
            return;
        }

        nextStep();
    };

    const handleMapClick = () => {
        setShowMap(true);

        // Obtener ubicación actual del usuario
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const location = {
                        latitud: position.coords.latitude,
                        longitud: position.coords.longitude
                    };
                    setMapLocation(location);
                    handleChange('datosPersonales', 'ubicacion', location);
                    alert('Ubicación capturada correctamente');
                },
                (error) => {
                    console.error('Error al obtener ubicación:', error);
                    // Ubicación por defecto (San José, Costa Rica)
                    const defaultLocation = {
                        latitud: 9.9281,
                        longitud: -84.0907
                    };
                    setMapLocation(defaultLocation);
                    handleChange('datosPersonales', 'ubicacion', defaultLocation);
                    alert('Se usó ubicación por defecto');
                }
            );
        } else {
            alert('Tu navegador no soporta geolocalización');
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Datos Personales</h2>

            {/* Nombre Completo */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Nombre Completo <span className="text-red-500">*</span>
                </label>
                <Input
                    name="nombre"
                    value={formData.datosPersonales.nombre || ''}
                    onChange={(e) => handleChange('datosPersonales', 'nombre', e.target.value)}
                    placeholder="Ingresa tu nombre completo"
                    required
                    disabled={loadingUser}
                    className="w-full"
                />
                {loadingUser && (
                    <p className="text-xs text-gray-500">Cargando datos del usuario...</p>
                )}
            </div>

            {/* Carné de Identidad */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Carné de Identidad <span className="text-red-500">*</span>
                </label>
                <Input
                    name="carneIdentidad"
                    value={formData.datosPersonales.carneIdentidad || ''}
                    onChange={(e) => handleChange('datosPersonales', 'carneIdentidad', e.target.value)}
                    placeholder="Ej: 1-2345-6789"
                    required
                    className="w-full"
                />
            </div>

            {/* Ubicación en el Mapa */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Ubicación <span className="text-red-500">*</span>
                </label>
                <Button
                    type="button"
                    onClick={handleMapClick}
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2 h-12"
                >
                    <MapPin className="h-5 w-5" />
                    {formData.datosPersonales.ubicacion?.latitud
                        ? `✓ Ubicación guardada (${formData.datosPersonales.ubicacion.latitud.toFixed(4)}, ${formData.datosPersonales.ubicacion.longitud.toFixed(4)})`
                        : 'Seleccionar mi ubicación actual'
                    }
                </Button>
                {formData.datosPersonales.ubicacion?.latitud && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-sm text-green-700 font-medium">✓ Ubicación capturada correctamente</p>
                        <p className="text-xs text-green-600 mt-1">
                            Lat: {formData.datosPersonales.ubicacion.latitud.toFixed(6)},
                            Long: {formData.datosPersonales.ubicacion.longitud.toFixed(6)}
                        </p>
                    </div>
                )}
            </div>

            {showMap && mapLocation && (
                <div className="mt-4 p-4 border rounded-lg bg-blue-50 border-blue-200">
                    <p className="text-sm text-blue-800 mb-2 font-medium">
                        📍 Ubicación detectada
                    </p>
                    <div className="text-xs text-blue-700 space-y-1">
                        <p>Latitud: {mapLocation.latitud}</p>
                        <p>Longitud: {mapLocation.longitud}</p>
                    </div>
                    <Button
                        type="button"
                        onClick={() => setShowMap(false)}
                        variant="secondary"
                        className="mt-3 w-full"
                        size="sm"
                    >
                        Cerrar
                    </Button>
                </div>
            )}

            <div className="pt-4">
                <Button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700">
                    Siguiente
                </Button>
            </div>
        </div>
    );
};

export default Step1Personal;
