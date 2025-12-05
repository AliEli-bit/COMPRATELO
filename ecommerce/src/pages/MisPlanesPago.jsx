import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Calendar, DollarSign, CheckCircle, Clock, AlertCircle, CreditCard } from 'lucide-react';
import ProveedorHeader from '../components/layout/ProveedorHeader';

const MisPlanesPago = () => {
    const [planes, setPlanes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/proveedores');
            return;
        }

        const fetchPlanes = async () => {
            try {
                const response = await api.get('/planes-pago/mis-planes');
                setPlanes(response.data);
            } catch (error) {
                console.error('Error al obtener planes de pago:', error);
                setError('Error al cargar tus planes de pago');
            } finally {
                setLoading(false);
            }
        };

        fetchPlanes();
    }, [navigate]);

    const getEstadoCuotaColor = (estado) => {
        const colores = {
            pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            pagada: 'bg-green-100 text-green-800 border-green-200',
            vencida: 'bg-red-100 text-red-800 border-red-200',
        };
        return colores[estado] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getEstadoCuotaIcon = (estado) => {
        const iconos = {
            pendiente: <Clock className="w-4 h-4" />,
            pagada: <CheckCircle className="w-4 h-4" />,
            vencida: <AlertCircle className="w-4 h-4" />,
        };
        return iconos[estado] || <Clock className="w-4 h-4" />;
    };

    const getEstadoPlanColor = (estado) => {
        const colores = {
            activo: 'bg-blue-100 text-blue-800 border-blue-200',
            completado: 'bg-green-100 text-green-800 border-green-200',
            vencido: 'bg-red-100 text-red-800 border-red-200',
            cancelado: 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colores[estado] || 'bg-gray-100 text-gray-800 border-gray-200';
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
            <ProveedorHeader title="Mis Planes de Pago" />

            <div className="max-w-6xl mx-auto px-4 py-8 mt-16">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Planes de Pago</h1>
                    <p className="text-gray-600">Administra tus cuotas de financiamiento</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-800">{error}</p>
                    </div>
                )}

                {planes.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                        <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No tienes planes de pago activos</h3>
                        <p className="text-gray-600 mb-6">Los planes de pago se generan automáticamente cuando realizas una compra con financiamiento</p>
                        <button
                            onClick={() => navigate('/proveedores')}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl transition-all duration-300 font-medium"
                        >
                            Explorar Productos
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {planes.map((plan) => {
                            const cuotasPagadas = plan.cuotas.filter(c => c.estado === 'pagada').length;
                            const progreso = (cuotasPagadas / plan.numeroCuotas) * 100;

                            return (
                                <div
                                    key={plan._id}
                                    className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden"
                                >
                                    <div className="p-6">
                                        {/* Header del Plan */}
                                        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                            <div>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        Plan #{plan.orden?.numeroOrden || 'N/A'}
                                                    </h3>
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getEstadoPlanColor(plan.estado)}`}>
                                                        {plan.estado.charAt(0).toUpperCase() + plan.estado.slice(1)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-500">
                                                    Creado el {new Date(plan.fechaCreacion).toLocaleDateString('es-ES', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                            </div>

                                            <div className="mt-4 md:mt-0 text-left md:text-right">
                                                <p className="text-sm text-gray-600 mb-1">Monto Financiado</p>
                                                <p className="text-3xl font-bold text-gray-900">${plan.montoFinanciado.toFixed(2)}</p>
                                                <p className="text-xs text-gray-500 mt-1">{plan.numeroCuotas} cuotas mensuales</p>
                                            </div>
                                        </div>

                                        {/* Barra de Progreso */}
                                        <div className="mb-6">
                                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                                <span>Progreso de Pago</span>
                                                <span className="font-medium">{cuotasPagadas} de {plan.numeroCuotas} cuotas pagadas</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                                <div
                                                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-500"
                                                    style={{ width: `${progreso}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Lista de Cuotas */}
                                        <div className="border-t border-gray-100 pt-4">
                                            <h4 className="text-sm font-medium text-gray-700 mb-4">Detalle de Cuotas</h4>
                                            <div className="space-y-3">
                                                {plan.cuotas.map((cuota) => (
                                                    <div
                                                        key={cuota.numeroCuota}
                                                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-gray-200">
                                                                <span className="font-bold text-gray-700">{cuota.numeroCuota}</span>
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-gray-900">${cuota.monto.toFixed(2)}</p>
                                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                    <Calendar className="w-4 h-4" />
                                                                    <span>
                                                                        Vence: {new Date(cuota.fechaVencimiento).toLocaleDateString('es-ES', {
                                                                            day: 'numeric',
                                                                            month: 'short',
                                                                            year: 'numeric'
                                                                        })}
                                                                    </span>
                                                                </div>
                                                                {cuota.fechaPago && (
                                                                    <p className="text-xs text-green-600 mt-1">
                                                                        Pagada el {new Date(cuota.fechaPago).toLocaleDateString('es-ES')}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-3">
                                                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getEstadoCuotaColor(cuota.estado)}`}>
                                                                {getEstadoCuotaIcon(cuota.estado)}
                                                                {cuota.estado.charAt(0).toUpperCase() + cuota.estado.slice(1)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Información Adicional */}
                                        <div className="mt-6 pt-4 border-t border-gray-100">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                <div>
                                                    <p className="text-gray-500 mb-1">Total del Pedido</p>
                                                    <p className="font-semibold text-gray-900">${plan.montoTotal.toFixed(2)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500 mb-1">Financiado</p>
                                                    <p className="font-semibold text-gray-900">${plan.montoFinanciado.toFixed(2)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500 mb-1">Tasa de Interés</p>
                                                    <p className="font-semibold text-gray-900">{plan.tasaInteres}%</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500 mb-1">Estado</p>
                                                    <p className="font-semibold text-gray-900 capitalize">{plan.estado}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MisPlanesPago;
