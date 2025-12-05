import React, { useState, useEffect } from 'react';
import { CircularProgress } from '@mui/material';
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    CreditCard,
    Store,
    RefreshCw,
    CheckCircle,
    Clock,
    AlertCircle,
    ArrowUpRight,
    ArrowDownRight,
    DollarSign,
    Calendar
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API_URL = '/api';

const AdminWallet = () => {
    const { token } = useAuth();
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [pendingOrders, setPendingOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [processingId, setProcessingId] = useState(null);

    const fetchWalletData = async () => {
        try {
            setLoading(true);
            setError(null);

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            // 1. Obtener datos de Tesorería (Balance y Transacciones)
            const tesoreriaResponse = await axios.get(`${API_URL}/tesoreria`, config);
            const tesoreriaData = tesoreriaResponse.data.data;

            setBalance(tesoreriaData.saldo);
            setTransactions(tesoreriaData.transacciones);

            // 2. Obtener órdenes pendientes de dispersión
            const ordenesResponse = await axios.get(`${API_URL}/ordenes/admin/todas`, config);
            const allOrders = ordenesResponse.data.data || [];

            const pending = allOrders.filter(order =>
                order.financiamiento &&
                order.financiamiento.activo &&
                order.financiamiento.pago_inicial_pagado &&
                !order.financiamiento.monto_financiado_descontado
            ).map(order => ({
                id: order._id,
                numeroOrden: order.numeroOrden,
                storeName: order.items[0]?.proveedor?.nombre || 'Tienda Desconocida',
                product: order.items[0]?.producto?.nombre || 'Producto Desconocido',
                totalAmount: order.total,
                initialPayment: order.financiamiento.pago_inicial,
                status: 'Pago Inicial Recibido / Esperando Dispersión',
                date: order.createdAt
            }));

            setPendingOrders(pending);

        } catch (err) {
            console.error('Error fetching wallet data:', err);
            setError('Error al cargar los datos de la wallet. Por favor intente de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchWalletData();
        }
    }, [token]);

    const handlePayStore = async (orderId) => {
        try {
            setProcessingId(orderId);
            const orderToPay = pendingOrders.find(o => o.id === orderId);

            if (!orderToPay) return;

            if (balance < orderToPay.totalAmount) {
                alert("Fondos insuficientes en la Master Wallet para realizar esta operación.");
                setProcessingId(null);
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            await axios.put(`${API_URL}/ordenes/${orderId}/liberar-pago`, {}, config);
            await fetchWalletData();

        } catch (err) {
            console.error('Error releasing payment:', err);
            const msg = err.response?.data?.message || 'Error al liberar el pago. Intente nuevamente.';
            alert(msg);
        } finally {
            setProcessingId(null);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    };

    // Calculate statistics
    const totalIngresos = transactions.filter(t => t.tipo === 'ingreso').reduce((sum, t) => sum + t.monto, 0);
    const totalEgresos = transactions.filter(t => t.tipo === 'egreso').reduce((sum, t) => sum + t.monto, 0);

    if (loading && !balance && transactions.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <CircularProgress size={40} className="text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Wallet className="w-7 h-7 text-blue-600" />
                            Tesorería / Master Wallet
                        </h1>
                        <p className="text-gray-500 mt-1">Gestión central de fondos CrediLink</p>
                    </div>
                    <button
                        onClick={fetchWalletData}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Actualizar
                    </button>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                )}

                {/* Virtual Card */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-blue-500 opacity-10 rounded-full blur-2xl"></div>

                    <div className="relative z-10 flex flex-col h-full justify-between min-h-[200px]">
                        <div className="flex justify-between items-start">
                            <CreditCard className="w-10 h-10 opacity-80" />
                            <span className="text-lg font-mono tracking-widest">CrediLink</span>
                        </div>

                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">Balance Total CrediLink</p>
                            <h2 className="text-4xl font-bold tracking-tight">
                                {formatCurrency(balance)}
                            </h2>
                        </div>

                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-xs text-gray-400 mb-1">Titular</p>
                                <p className="font-medium tracking-wide uppercase">Master Account</p>
                            </div>
                            <div className="flex items-center gap-2 text-sm bg-white/10 px-3 py-1.5 rounded-full">
                                <CheckCircle className="w-4 h-4" />
                                <span>Activo</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-green-50 rounded-lg">
                                <TrendingUp className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Ingresos</p>
                                <p className="text-xl font-bold text-gray-900">
                                    {formatCurrency(totalIngresos)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-red-50 rounded-lg">
                                <TrendingDown className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Egresos</p>
                                <p className="text-xl font-bold text-gray-900">
                                    {formatCurrency(totalEgresos)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <Clock className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Dispersiones Pendientes</p>
                                <p className="text-xl font-bold text-gray-900">
                                    {pendingOrders.length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Transactions History */}
                    <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-gray-600" />
                            Historial de Transacciones
                        </h3>
                        <div className="space-y-3 max-h-[500px] overflow-y-auto">
                            {transactions.length > 0 ? (
                                transactions.map((tx, index) => (
                                    <div key={tx._id || index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                        <div className={`p-2 rounded-lg ${tx.tipo === 'ingreso' ? 'bg-green-100' : 'bg-red-100'}`}>
                                            {tx.tipo === 'ingreso' ? (
                                                <ArrowUpRight className="w-4 h-4 text-green-600" />
                                            ) : (
                                                <ArrowDownRight className="w-4 h-4 text-red-600" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start gap-2">
                                                <p className="text-sm font-medium text-gray-900 truncate">{tx.descripcion}</p>
                                                <p className={`text-sm font-bold whitespace-nowrap ${tx.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                                                    {tx.tipo === 'ingreso' ? '+' : '-'}{formatCurrency(tx.monto)}
                                                </p>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(tx.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">Ref: {tx.referencia}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-500">
                                    <DollarSign className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                    <p className="text-sm">No hay transacciones recientes</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Pending Dispersions */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Store className="w-5 h-5 text-gray-600" />
                            Dispersiones Pendientes
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Orden</th>
                                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tienda</th>
                                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Producto</th>
                                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Monto</th>
                                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Acción</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {pendingOrders.length > 0 ? (
                                        pendingOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-4">
                                                    <span className="text-sm font-medium text-blue-600">
                                                        {order.numeroOrden || order.id.substring(0, 8) + '...'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <Store className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm text-gray-900 truncate max-w-[120px]" title={order.storeName}>
                                                            {order.storeName}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className="text-sm text-gray-700 truncate max-w-[150px] block" title={order.product}>
                                                        {order.product}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className="text-sm font-bold text-gray-900">
                                                        {formatCurrency(order.totalAmount)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                                                        <Clock className="w-3 h-3" />
                                                        Pendiente
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <button
                                                        onClick={() => handlePayStore(order.id)}
                                                        disabled={processingId === order.id}
                                                        className="inline-flex items-center justify-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {processingId === order.id ? (
                                                            <CircularProgress size={16} className="text-white" />
                                                        ) : (
                                                            'Liberar Pago'
                                                        )}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-12 text-center">
                                                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                                                <p className="text-gray-500">¡Todo al día! No hay dispersiones pendientes.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminWallet;
