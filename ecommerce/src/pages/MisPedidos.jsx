import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Package, Clock, CheckCircle, XCircle, Truck, MapPin } from 'lucide-react';
import ProveedorHeader from '../components/layout/ProveedorHeader';

const MisPedidos = () => {
    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/proveedores');
            return;
        }

        const fetchPedidos = async () => {
            try {
                const response = await api.get('/ordenes/mis-ordenes');
                setPedidos(response.data);
            } catch (error) {
                console.error('Error al obtener pedidos:', error);
                setError('Error al cargar tus pedidos');
            } finally {
                setLoading(false);
            }
        };

        fetchPedidos();
    }, [navigate]);

    const getEstadoColor = (estado) => {
        const colores = {
            pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            procesando: 'bg-blue-100 text-blue-800 border-blue-200',
            enviado: 'bg-purple-100 text-purple-800 border-purple-200',
            entregado: 'bg-green-100 text-green-800 border-green-200',
            cancelado: 'bg-red-100 text-red-800 border-red-200',
        };
        return colores[estado] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getEstadoIcon = (estado) => {
        const iconos = {
            pendiente: <Clock className="w-4 h-4" />,
            procesando: <Package className="w-4 h-4" />,
            enviado: <Truck className="w-4 h-4" />,
            entregado: <CheckCircle className="w-4 h-4" />,
            cancelado: <XCircle className="w-4 h-4" />,
        };
        return iconos[estado] || <Package className="w-4 h-4" />;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <ProveedorHeader title="Mis Pedidos" />

            <div className="max-w-6xl mx-auto px-4 py-8 mt-16">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Historial de Pedidos</h1>
                    <p className="text-gray-600">Revisa el estado de tus compras</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-800">{error}</p>
                    </div>
                )}

                {pedidos.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                        <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No tienes pedidos aún</h3>
                        <p className="text-gray-600 mb-6">Comienza a explorar nuestros productos</p>
                        <button
                            onClick={() => navigate('/proveedores')}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl transition-all duration-300 font-medium"
                        >
                            Explorar Productos
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {pedidos.map((pedido) => (
                            <div
                                key={pedido._id}
                                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden"
                            >
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                                        <div className="mb-4 md:mb-0">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    Pedido #{pedido.numeroOrden}
                                                </h3>
                                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getEstadoColor(pedido.estadoEnvio)}`}>
                                                    {getEstadoIcon(pedido.estadoEnvio)}
                                                    {pedido.estadoEnvio.charAt(0).toUpperCase() + pedido.estadoEnvio.slice(1)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                {new Date(pedido.createdAt).toLocaleDateString('es-ES', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-sm text-gray-600 mb-1">Total</p>
                                            <p className="text-2xl font-bold text-gray-900">${pedido.total.toFixed(2)}</p>
                                            {pedido.financiamiento?.activo && (
                                                <div className="mt-2 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                    Financiado 70%
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Productos */}
                                    <div className="border-t border-gray-100 pt-4 mb-4">
                                        <h4 className="text-sm font-medium text-gray-700 mb-3">Productos</h4>
                                        <div className="space-y-2">
                                            {pedido.items.map((item, index) => (
                                                <div key={index} className="flex items-center justify-between text-sm">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                            <Package className="w-6 h-6 text-gray-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">{item.nombre}</p>
                                                            <p className="text-gray-500">Cantidad: {item.cantidad}</p>
                                                        </div>
                                                    </div>
                                                    <p className="font-medium text-gray-900">${item.subtotal.toFixed(2)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Dirección de envío */}
                                    {pedido.direccionEnvio && (
                                        <div className="border-t border-gray-100 pt-4">
                                            <div className="flex items-start gap-2">
                                                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700 mb-1">Dirección de envío</p>
                                                    <p className="text-sm text-gray-600">
                                                        {pedido.direccionEnvio.calle}, {pedido.direccionEnvio.ciudad}, {pedido.direccionEnvio.estado} {pedido.direccionEnvio.codigoPostal}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Detalles de financiamiento */}
                                    {pedido.financiamiento?.activo && (
                                        <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-blue-900 mb-2">Detalles de Financiamiento</h4>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <p className="text-blue-700">Pago inicial (30%)</p>
                                                    <p className="font-bold text-blue-900">${pedido.financiamiento.pago_inicial.toFixed(2)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-blue-700">Financiado (70%)</p>
                                                    <p className="font-bold text-blue-900">${pedido.financiamiento.monto_financiado.toFixed(2)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MisPedidos;
