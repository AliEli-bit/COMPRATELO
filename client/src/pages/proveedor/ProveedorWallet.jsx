import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    CircularProgress,
    Alert,
    List,
    ListItem,
    Chip,
    IconButton
} from '@mui/material';
import {
    AccountBalanceWallet as WalletIcon,
    Store as StoreIcon,
    TrendingUp as TrendingUpIcon,
    CalendarToday as CalendarIcon,
    Refresh as RefreshIcon,
    Receipt as ReceiptIcon,
    Home as HomeIcon,
    CreditCard as CreditCardIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = '/api';

const ProveedorWallet = () => {
    const navigate = useNavigate();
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
        fetchWalletData();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount || 0);
    };

    const formatDateTime = (date) => {
        return new Date(date).toLocaleString('es-MX', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <CircularProgress />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-3">
                            <IconButton onClick={() => navigate('/proveedor/dashboard')} size="small">
                                <HomeIcon />
                            </IconButton>
                            <div className="flex items-center gap-2">
                                <WalletIcon className="text-blue-600" sx={{ fontSize: 24 }} />
                                <Typography variant="h6" className="font-bold text-gray-900">
                                    Mi Wallet
                                </Typography>
                            </div>
                        </div>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={fetchWalletData}
                            disabled={loading}
                            startIcon={<RefreshIcon />}
                        >
                            Actualizar
                        </Button>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="p-4 lg:p-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    {error ? (
                        <Alert severity="error" className="mb-4">
                            {error}
                        </Alert>
                    ) : (
                        <>
                            {/* Status Badge */}
                            <header className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                    <Typography variant="body2" className="font-medium">
                                        Activo
                                    </Typography>
                                </div>
                            </header>

                            {/* Virtual Card */}
                            <Card
                                className="shadow-xl rounded-2xl overflow-hidden"
                                sx={{
                                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                                }}
                            >
                                <CardContent sx={{ p: 4 }}>
                                    <div className="relative z-10 flex flex-col h-full justify-between min-h-[200px]">
                                        <div className="flex justify-between items-start mb-6">
                                            <CreditCardIcon sx={{ fontSize: 40, color: 'white', opacity: 0.8 }} />
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    color: 'white',
                                                    fontFamily: 'monospace',
                                                    letterSpacing: '0.1em',
                                                    fontSize: '1.125rem'
                                                }}
                                            >
                                                CrediLink
                                            </Typography>
                                        </div>

                                        <div className="mb-6">
                                            <Typography
                                                variant="caption"
                                                sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mb: 0.5 }}
                                            >
                                                Saldo Disponible
                                            </Typography>
                                            <Typography
                                                variant="h3"
                                                sx={{
                                                    color: 'white',
                                                    fontWeight: 'bold',
                                                    letterSpacing: '-0.02em'
                                                }}
                                            >
                                                ${(walletData?.balanceTienda || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                            </Typography>
                                        </div>

                                        <div className="flex justify-between items-end">
                                            <div>
                                                <Typography
                                                    variant="caption"
                                                    sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mb: 0.5 }}
                                                >
                                                    Titular
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color: 'white',
                                                        fontWeight: 500,
                                                        letterSpacing: '0.05em',
                                                        textTransform: 'uppercase'
                                                    }}
                                                >
                                                    Tienda Proveedor
                                                </Typography>
                                            </div>
                                            <div className="text-right">
                                                <Typography
                                                    variant="caption"
                                                    sx={{ color: 'rgba(255,255,255,0.7)', display: 'block', mb: 0.5 }}
                                                >
                                                    Límite Total
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    sx={{ color: 'white', fontWeight: 500 }}
                                                >
                                                    $100
                                                </Typography>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Statistics */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Card className="shadow-sm border border-gray-100">
                                    <CardContent sx={{ p: 3 }}>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="p-3 bg-blue-50 rounded-lg">
                                                <WalletIcon sx={{ fontSize: 24, color: '#2563eb' }} />
                                            </div>
                                            <div>
                                                <Typography variant="body2" className="text-gray-500">
                                                    Saldo Utilizado
                                                </Typography>
                                                <Typography variant="h6" className="font-bold text-gray-900">
                                                    {formatCurrency(walletData?.balanceTienda || 0)}
                                                </Typography>
                                            </div>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2">
                                            <div
                                                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                                style={{ width: '100%' }}
                                            ></div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="shadow-sm border border-gray-100">
                                    <CardContent sx={{ p: 3 }}>
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-green-50 rounded-lg">
                                                <TrendingUpIcon sx={{ fontSize: 24, color: '#16a34a' }} />
                                            </div>
                                            <div>
                                                <Typography variant="body2" className="text-gray-500">
                                                    Próximo Corte
                                                </Typography>
                                                <Typography variant="h6" className="font-bold text-gray-900">
                                                    {new Date().getDate()} {new Date().toLocaleDateString('es-MX', { month: 'short' })}
                                                </Typography>
                                                <Typography variant="caption" className="text-green-600 font-medium">
                                                    Al día
                                                </Typography>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="shadow-sm border border-gray-100">
                                    <CardContent sx={{ p: 3 }}>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Typography variant="body2" className="text-gray-500 mb-1">
                                                    Estado de Cuenta
                                                </Typography>
                                                <Chip
                                                    label="Al día"
                                                    size="small"
                                                    sx={{
                                                        bgcolor: '#dcfce7',
                                                        color: '#16a34a',
                                                        fontWeight: 500
                                                    }}
                                                />
                                            </div>
                                            <Button
                                                variant="text"
                                                size="small"
                                                sx={{ textTransform: 'none', fontWeight: 500 }}
                                            >
                                                Ver Detalles
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Transactions Section */}
                            <Card className="shadow-sm border border-gray-100">
                                <CardContent sx={{ p: 3 }}>
                                    <div className="flex justify-between items-center mb-6">
                                        <Typography variant="h6" className="font-bold text-gray-900">
                                            Transacciones Recientes
                                        </Typography>
                                    </div>

                                    {walletData?.transacciones && walletData.transacciones.length > 0 ? (
                                        <List className="space-y-3">
                                            {walletData.transacciones.map((tx, index) => (
                                                <ListItem
                                                    key={tx._id || index}
                                                    className="bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                                    sx={{ p: 2 }}
                                                >
                                                    <div className="flex items-center gap-4 w-full">
                                                        <div className={`p-3 rounded-lg ${tx.tipo === 'ingreso' ? 'bg-green-100' : 'bg-red-100'}`}>
                                                            <StoreIcon sx={{
                                                                fontSize: 24,
                                                                color: tx.tipo === 'ingreso' ? '#16a34a' : '#dc2626'
                                                            }} />
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex justify-between items-start mb-1">
                                                                <Typography variant="body1" className="font-medium text-gray-900">
                                                                    {tx.descripcion}
                                                                </Typography>
                                                                <Typography
                                                                    variant="h6"
                                                                    className={`font-bold ${tx.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}
                                                                >
                                                                    {tx.tipo === 'ingreso' ? '+' : '-'}{formatCurrency(tx.monto)}
                                                                </Typography>
                                                            </div>
                                                            <div className="flex justify-between items-center">
                                                                <Typography variant="caption" className="text-gray-500">
                                                                    {formatDateTime(tx.fecha)}
                                                                </Typography>
                                                                <Typography variant="caption" className="text-gray-400">
                                                                    Ref: {tx.referencia?.substring(0, 8)}...
                                                                </Typography>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </ListItem>
                                            ))}
                                        </List>
                                    ) : (
                                        <div className="text-center py-16">
                                            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <ReceiptIcon sx={{ fontSize: 40, color: '#9ca3af' }} />
                                            </div>
                                            <Typography variant="h6" className="text-gray-600 mb-2 font-medium">
                                                No hay transacciones
                                            </Typography>
                                            <Typography variant="body2" className="text-gray-500">
                                                Las transacciones aparecerán aquí cuando recibas pagos
                                            </Typography>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ProveedorWallet;
