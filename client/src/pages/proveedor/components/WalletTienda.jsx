import React, { useState, useEffect } from 'react';
import { CreditCard, Wallet, TrendingUp, AlertCircle, Calendar, RefreshCw, Store } from 'lucide-react';
import axios from 'axios';

const API_URL = '/api';

const WalletTienda = ({ open, onClose }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [walletData, setWalletData] = useState(null);

    const fetchWalletData = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const response = await axios.get(`${API_URL}/wallet/tienda`, config);
            setWalletData(response.data.data);
        } catch (err) {
            console.error('Error fetching wallet data:', err);
            setError(err.response?.data?.message || 'Error al cargar los datos de la wallet');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchWalletData();
        }
    }, [open]);

    const formatCurrency = (amount) => {
        return `$${(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatDateTime = (date) => {
        return new Date(date).toLocaleString('es-MX', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-gray-50 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Wallet className="w-6 h-6 text-blue-600" />
                        <h1 className="text-xl font-bold text-gray-900">Mi Wallet</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            <span className="font-medium">Activo</span>
                        </div>
                        <button
                            onClick={fetchWalletData}
                            disabled={loading}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                            title="Actualizar"
                        >
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
                    {loading && !walletData ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <p className="text-red-800">{error}</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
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
                                            {formatCurrency(walletData?.balanceTienda)}
                                        </h2>
                                    </div>

                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-xs text-gray-400 mb-1">Titular</p>
                                            <p className="font-medium tracking-wide uppercase">Tienda Proveedor</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400 mb-1">Límite Total</p>
                                            <p className="font-medium">Ilimitado</p>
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
                                                {formatCurrency(walletData?.balanceTienda || 0)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-green-50 rounded-lg">
                                            <TrendingUp className="w-6 h-6 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Próximo Corte</p>
                                            <p className="text-xl font-bold text-gray-900">
                                                {new Date().getDate()} {new Date().toLocaleDateString('es-MX', { month: 'short' })}
                                            </p>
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
                                    <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                        Ver Detalles
                                    </button>
                                </div>
                            </div>

                            {/* Transacciones Recientes */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-bold text-gray-900">Transacciones Recientes</h3>
                                    {walletData?.totalTransacciones > 0 && (
                                        <span className="text-sm text-gray-500">
                                            {walletData.totalTransacciones} transacciones
                                        </span>
                                    )}
                                </div>

                                {walletData?.transacciones && walletData.transacciones.length > 0 ? (
                                    <div className="space-y-3">
                                        {walletData.transacciones.map((tx, index) => (
                                            <div
                                                key={tx._id || index}
                                                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                            >
                                                <div className={`p-2 rounded-full ${tx.tipo === 'ingreso' ? 'bg-green-100' : 'bg-red-100'}`}>
                                                    <Store className={`w-5 h-5 ${tx.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`} />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className="font-medium text-gray-900">{tx.descripcion}</span>
                                                        <span className={`font-bold ${tx.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                                                            {tx.tipo === 'ingreso' ? '+' : '-'}{formatCurrency(tx.monto)}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs text-gray-500">
                                                            {formatDateTime(tx.fecha)}
                                                        </span>
                                                        <span className="text-xs text-gray-400">
                                                            Ref: {tx.referencia?.substring(0, 8)}...
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Store className="w-8 h-8 text-gray-400" />
                                        </div>
                                        <h4 className="text-lg font-semibold text-gray-600 mb-1">
                                            No hay transacciones
                                        </h4>
                                        <p className="text-sm text-gray-500">
                                            Las transacciones aparecerán aquí cuando recibas pagos
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WalletTienda;
