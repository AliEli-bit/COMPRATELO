import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { CreditCard, Wallet, TrendingUp, AlertCircle, Calendar, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

import ProveedorHeader from '../components/layout/ProveedorHeader';
import PaymentModal from '../components/PaymentModal';

const MiWallet = () => {
    const [wallet, setWallet] = useState(null);
    const [planesPago, setPlanesPago] = useState([]);
    const [loading, setLoading] = useState(true);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [selectedCuota, setSelectedCuota] = useState(null);
    const [selectedPlanId, setSelectedPlanId] = useState(null);
    const navigate = useNavigate();

    // Check authentication
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/proveedores');
            return;
        }
    }, [navigate]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [walletResponse, planesResponse] = await Promise.all([
                    api.get('/wallet/mi-wallet'),
                    api.get('/planes-pago/mis-planes')
                ]);
                setWallet(walletResponse.data);
                setPlanesPago(planesResponse.data);
            } catch (error) {
                console.error('Error al obtener datos:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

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

    const handleCuotaClick = (cuota, planId) => {
        if (cuota.estado === 'pendiente') {
            setSelectedCuota(cuota);
            setSelectedPlanId(planId);
            setPaymentModalOpen(true);
        }
    };

    const handlePaymentSuccess = (paymentData) => {
        // Actualizar el plan de pago en el estado
        setPlanesPago(prevPlanes =>
            prevPlanes.map(plan => {
                if (plan._id === selectedPlanId) {
                    return {
                        ...plan,
                        cuotas: plan.cuotas.map(c =>
                            c.numeroCuota === paymentData.cuota.numeroCuota
                                ? { ...c, estado: 'pagada', fechaPago: paymentData.cuota.fechaPago }
                                : c
                        ),
                        estado: paymentData.planEstado
                    };
                }
                return plan;
            })
        );

        // Actualizar el wallet si viene en la respuesta
        if (paymentData.wallet) {
            setWallet(prevWallet => ({
                ...prevWallet,
                saldoDisponible: paymentData.wallet.saldoDisponible,
                saldoUtilizado: paymentData.wallet.saldoUtilizado
            }));
        }

        // Cerrar el modal
        setPaymentModalOpen(false);
        setSelectedCuota(null);
        setSelectedPlanId(null);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!wallet) {
        return (
            <div className="min-h-screen bg-gray-50">
                <ProveedorHeader title="Mi Wallet" />
                <div className="flex flex-col items-center justify-center p-4 h-[calc(100vh-64px)] mt-16">
                    <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">No tienes una Wallet activa</h2>
                    <p className="text-gray-500 mb-6">Solicita un crédito para activar tu Wallet.</p>
                    <Button onClick={() => navigate('/solicitud-credito')}>Solicitar Crédito</Button>
                </div>
            </div>
        );
    }

    const porcentajeUso = (wallet.saldoUtilizado / wallet.limiteCredito) * 100;
    const planesActivos = planesPago.filter(p => p.estado === 'activo');

    return (
        <div className="min-h-screen bg-gray-50">
            <ProveedorHeader title="Mi Wallet" />
            <div className="p-4 lg:p-8 mt-16">
                <div className="max-w-4xl mx-auto space-y-8">
                    <header className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            <span className="font-medium">Activo</span>
                        </div>
                    </header>

                    {/* Tarjeta Virtual */}
                    <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl"></div>
                        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-blue-500 opacity-10 rounded-full blur-2xl"></div>

                        <div className="relative z-10 flex flex-col h-full justify-between min-h-[200px]">
                            <div className="flex justify-between items-start">
                                <CreditCard className="w-10 h-10 opacity-80" />
                                <span className="text-lg font-mono tracking-widest">CrediLink</span>
                            </div>

                            <div className="space-y-1">
                                <p className="text-sm text-gray-400">Saldo Disponible</p>
                                <h2 className="text-4xl font-bold tracking-tight">
                                    ${wallet.saldoDisponible.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </h2>
                            </div>

                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-xs text-gray-400 mb-1">Titular</p>
                                    <p className="font-medium tracking-wide uppercase">Usuario CrediLink</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 mb-1">Límite Total</p>
                                    <p className="font-medium">${wallet.limiteCredito.toLocaleString('en-US')}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Estadísticas */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <Wallet className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Saldo Utilizado</p>
                                    <p className="text-xl font-bold text-gray-900">
                                        ${wallet.saldoUtilizado.toLocaleString('en-US')}
                                    </p>
                                </div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${porcentajeUso}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <TrendingUp className="w-6 h-6 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Próximo Corte</p>
                                    <p className="text-xl font-bold text-gray-900">30 Nov</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Estado de Cuenta</p>
                                <p className="text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full text-sm inline-block">
                                    Al día
                                </p>
                            </div>
                            <Button variant="outline" size="sm">Ver Detalles</Button>
                        </div>
                    </div>

                    {/* Planes de Pago Activos */}
                    {planesActivos.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-gray-900">Planes de Pago Activos</h3>
                                <button
                                    onClick={() => navigate('/mis-planes-pago')}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Ver todos
                                </button>
                            </div>

                            <div className="space-y-6">
                                {planesActivos.map((plan) => {
                                    const cuotasPagadas = plan.cuotas.filter(c => c.estado === 'pagada').length;
                                    const progreso = (cuotasPagadas / plan.numeroCuotas) * 100;

                                    return (
                                        <div key={plan._id} className="border border-gray-200 rounded-lg p-5">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h4 className="font-semibold text-gray-900 mb-1">
                                                        Pedido #{plan.orden?.numeroOrden || 'N/A'}
                                                    </h4>
                                                    <p className="text-sm text-gray-500">
                                                        {plan.numeroCuotas} cuotas de ${(plan.montoFinanciado / plan.numeroCuotas).toFixed(2)}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-500">Financiado</p>
                                                    <p className="text-2xl font-bold text-gray-900">
                                                        ${plan.montoFinanciado.toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Barra de progreso */}
                                            <div className="mb-4">
                                                <div className="flex justify-between text-xs text-gray-600 mb-2">
                                                    <span>Progreso</span>
                                                    <span>{cuotasPagadas} de {plan.numeroCuotas} pagadas</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all"
                                                        style={{ width: `${progreso}%` }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Próximas cuotas */}
                                            <div className="space-y-2">
                                                <p className="text-sm font-medium text-gray-700 mb-3">Próximas Cuotas</p>
                                                {plan.cuotas.slice(0, 3).map((cuota) => (
                                                    <div
                                                        key={cuota.numeroCuota}
                                                        onClick={() => handleCuotaClick(cuota, plan._id)}
                                                        className={`flex items-center justify-between p-3 bg-gray-50 rounded-lg transition-all ${cuota.estado === 'pendiente'
                                                            ? 'cursor-pointer hover:bg-blue-50 hover:border-blue-200 border border-transparent'
                                                            : 'cursor-default'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center">
                                                                <span className="text-sm font-bold text-gray-700">
                                                                    {cuota.numeroCuota}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-gray-900">
                                                                    ${cuota.monto.toFixed(2)}
                                                                </p>
                                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                                    <Calendar className="w-3 h-3" />
                                                                    {new Date(cuota.fechaVencimiento).toLocaleDateString('es-ES', {
                                                                        day: 'numeric',
                                                                        month: 'short'
                                                                    })}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getEstadoCuotaColor(cuota.estado)}`}>
                                                            {getEstadoCuotaIcon(cuota.estado)}
                                                            {cuota.estado}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Payment Modal */}
            <PaymentModal
                isOpen={paymentModalOpen}
                onClose={() => setPaymentModalOpen(false)}
                cuota={selectedCuota}
                planId={selectedPlanId}
                onPaymentSuccess={handlePaymentSuccess}
            />
        </div>
    );
};

export default MiWallet;
