import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { MapPin, Navigation, Check, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix para los iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Componente para manejar clics en el mapa
function LocationMarker({ position, setPosition }) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });

    return position === null ? null : <Marker position={position} />;
}

export default function UbicacionSelector({ onUbicacionSeleccionada, onClose }) {
    const [position, setPosition] = useState(null);
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [useCurrentLocation, setUseCurrentLocation] = useState(false);
    const mapRef = useRef(null);

    // Obtener ubicación actual del usuario
    const getCurrentLocation = () => {
        setLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const newPosition = {
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    };
                    setPosition(newPosition);
                    setUseCurrentLocation(true);
                    getAddressFromCoords(newPosition.lat, newPosition.lng);
                    setLoading(false);
                },
                (error) => {
                    console.error('Error al obtener ubicación:', error);
                    alert('No se pudo obtener tu ubicación. Por favor, selecciona manualmente en el mapa.');
                    setLoading(false);
                }
            );
        } else {
            alert('Tu navegador no soporta geolocalización');
            setLoading(false);
        }
    };

    // Obtener dirección desde coordenadas usando Nominatim (OpenStreetMap)
    const getAddressFromCoords = async (lat, lng) => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
            );
            const data = await response.json();

            if (data.display_name) {
                setAddress(data.display_name);
            }
        } catch (error) {
            console.error('Error al obtener dirección:', error);
        }
    };

    // Cuando se selecciona una posición en el mapa
    useEffect(() => {
        if (position && !useCurrentLocation) {
            getAddressFromCoords(position.lat, position.lng);
        }
    }, [position]);

    const handleConfirmar = () => {
        if (!position) {
            alert('Por favor, selecciona una ubicación en el mapa');
            return;
        }

        onUbicacionSeleccionada({
            latitud: position.lat,
            longitud: position.lng,
            direccion: address || 'Ubicación seleccionada en el mapa',
        });
    };

    // Posición inicial (Santa Cruz, Bolivia)
    const defaultCenter = [-17.7863, -63.1812];

    return (
        <div className="w-full h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-gray-900" />
                        <h3 className="text-lg font-bold text-gray-900">Selecciona tu Ubicación</h3>
                    </div>
                </div>
                <p className="text-sm text-gray-600">Haz clic en el mapa o usa tu ubicación actual</p>
            </div>

            {/* Botón de ubicación actual */}
            <div className="p-4 bg-gray-50 border-b border-gray-200">
                <button
                    onClick={getCurrentLocation}
                    disabled={loading}
                    className="w-full bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Obteniendo ubicación...</span>
                        </>
                    ) : (
                        <>
                            <Navigation className="w-4 h-4" />
                            <span>Usar Mi Ubicación Actual</span>
                        </>
                    )}
                </button>
            </div>

            {/* Mapa */}
            <div className="relative flex-1" style={{ minHeight: '300px' }}>
                <MapContainer
                    center={position || defaultCenter}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    ref={mapRef}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <LocationMarker position={position} setPosition={setPosition} />
                </MapContainer>

                {/* Instrucciones flotantes */}
                {!position && (
                    <div className="absolute top-3 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md z-[1000] max-w-[90%]">
                        <p className="text-xs text-gray-700 font-medium text-center">
                            👆 Toca el mapa para seleccionar
                        </p>
                    </div>
                )}
            </div>

            {/* Dirección seleccionada */}
            {address && (
                <div className="p-4 bg-gray-50 border-t border-gray-200">
                    <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-900 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-900">Dirección:</p>
                            <p className="text-xs text-gray-700 mt-0.5 line-clamp-2">{address}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer con botones */}
            <div className="p-4 bg-white border-t border-gray-200">
                <div className="flex gap-2">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleConfirmar}
                        disabled={!position}
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                        <Check className="w-4 h-4" />
                        <span>Confirmar</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
