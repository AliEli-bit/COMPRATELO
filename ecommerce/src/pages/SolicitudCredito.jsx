import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Step1Personal from '@/components/solicitud/Step1Personal';
import Step2Laboral from '@/components/solicitud/Step2Laboral';
import Step3Financiera from '@/components/solicitud/Step3Financiera';
import Step4Monto from '@/components/solicitud/Step4Monto';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import api from '../lib/api';
import { toast } from 'react-toastify';
import { ArrowLeft, CreditCard, AlertCircle } from 'lucide-react';

const SolicitudCredito = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasActiveCredit, setHasActiveCredit] = useState(false);
    const [wallet, setWallet] = useState(null);

    // Verificar si el usuario tiene crédito activo
    useEffect(() => {
        const checkCreditStatus = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await api.get('/wallet/mi-wallet');
                const walletData = response.data;

                // Verificar si tiene crédito activo:
                // 1. Si credit_status === 'ACTIVE'
                // 2. O si tiene limiteCredito > 0 (para wallets antiguas sin credit_status)
                if (walletData && (
                    walletData.credit_status === 'ACTIVE' ||
                    (walletData.limiteCredito > 0 && walletData.saldoDisponible !== undefined)
                )) {
                    setHasActiveCredit(true);
                    setWallet(walletData);
                } else {
                    setHasActiveCredit(false);
                    setWallet(null);
                }
            } catch (error) {
                // Si no tiene wallet o no está autenticado, permitir continuar
                if (error.response?.status === 404) {
                    setHasActiveCredit(false);
                    setWallet(null);
                } else {
                    // En caso de otro error, también permitir continuar (el backend validará)
                    setHasActiveCredit(false);
                    setWallet(null);
                }
            }
        };

        checkCreditStatus();
    }, [navigate]);
    const [formData, setFormData] = useState({
        datosPersonales: {
            nombre: '',
            carneIdentidad: '',
            ubicacion: {
                latitud: null,
                longitud: null,
                direccionCompleta: ''
            }
        },
        situacionLaboral: {
            tipo: '',
            empresa: '',
            descripcionActividad: '',
            ingresoMensual: '',
            antiguedad: ''
        },
        estabilidadFinanciera: {
            tieneDeudas: false,
            montoDeuda: '',
            personasDependientes: 0
        },
        montoSolicitado: ''
    });

    const handleChange = (section, field, value) => {
        if (section === 'root') {
            setFormData(prev => ({ ...prev, [field]: value }));
        } else {
            setFormData(prev => ({
                ...prev,
                [section]: {
                    ...prev[section],
                    [field]: value
                }
            }));
        }
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const submitForm = async () => {
        setIsSubmitting(true);

        // Validación adicional antes de enviar - verificar crédito activo una vez más
        try {
            const walletCheck = await api.get('/wallet/mi-wallet').catch(() => null);
            if (walletCheck?.data) {
                const walletData = walletCheck.data;
                if (walletData.credit_status === 'ACTIVE' ||
                    (walletData.limiteCredito > 0 && walletData.saldoDisponible !== undefined)) {
                    toast.error('Ya tienes una línea de crédito activa');
                    toast.info('No puedes solicitar un nuevo crédito mientras tengas uno activo. Usa tu saldo disponible para tus compras.');
                    setIsSubmitting(false);
                    navigate('/mi-wallet');
                    return;
                }
            }
        } catch (error) {
            // Si no tiene wallet, continuar con el envío
        }

        try {
            const response = await api.post('/solicitudes', formData);
            if (response.data && response.data.solicitud && response.data.solicitud._id) {
                // Redirigir a la página de procesamiento
                navigate(`/procesando-solicitud/${response.data.solicitud._id}`);
            } else {
                toast.success('Solicitud enviada con éxito');
                navigate('/proveedores');
            }
        } catch (error) {
            console.error('Error al enviar solicitud:', error);

            // Manejar error de crédito ya activo
            if (error.response && error.response.status === 400 && error.response.data.code === 'CREDIT_ALREADY_ACTIVE') {
                toast.error(error.response.data.message || 'Ya tienes una línea de crédito activa');
                toast.info(error.response.data.hint || 'Usa tu saldo disponible para tus compras');
                // Redirigir a la wallet
                navigate('/mi-wallet');
            } else {
                toast.error(error.response?.data?.message || 'Error al enviar la solicitud. Por favor intenta de nuevo.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return <Step1Personal formData={formData} handleChange={handleChange} nextStep={nextStep} />;
            case 2:
                return <Step2Laboral formData={formData} handleChange={handleChange} nextStep={nextStep} prevStep={prevStep} />;
            case 3:
                return <Step3Financiera formData={formData} handleChange={handleChange} nextStep={nextStep} prevStep={prevStep} />;
            case 4:
                return <Step4Monto formData={formData} handleChange={handleChange} prevStep={prevStep} submitForm={submitForm} isSubmitting={isSubmitting} />;
            default:
                return null;
        }
    };

    // Si tiene crédito activo, mostrar mensaje y bloquear formulario
    if (hasActiveCredit && wallet) {
        return (
            <div className="min-h-screen bg-gray-50">
                <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                        <button
                            onClick={() => navigate('/proveedores')}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span className="font-medium">Volver</span>
                        </button>
                        <div className="flex items-center gap-2">
                            <CreditCard className="w-6 h-6 text-blue-600" />
                            <span className="text-lg font-semibold text-gray-900">CrediLink</span>
                        </div>
                    </div>
                </header>
                <div className="container mx-auto px-4 py-8">
                    <Card className="max-w-2xl mx-auto">
                        <CardContent className="pt-8 pb-8">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="p-4 bg-green-100 rounded-full">
                                    <AlertCircle className="w-12 h-12 text-green-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    Ya tienes una línea de crédito activa
                                </h2>
                                <p className="text-gray-600 max-w-md">
                                    No puedes solicitar un nuevo crédito mientras tengas uno activo. Usa tu saldo disponible para tus compras.
                                </p>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 w-full max-w-md">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm text-gray-600">Saldo Disponible:</span>
                                        <span className="text-lg font-bold text-blue-900">
                                            ${wallet.saldoDisponible?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '0.00'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">Límite Total:</span>
                                        <span className="text-sm font-medium text-gray-700">
                                            ${wallet.limiteCredito?.toLocaleString('en-US') || '0'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => navigate('/mi-wallet')}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Ver Mi Wallet
                                    </button>
                                    <button
                                        onClick={() => navigate('/proveedores')}
                                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Ver Tiendas
                                    </button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Simple Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/proveedores')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Volver</span>
                    </button>
                    <div className="flex items-center gap-2">
                        <CreditCard className="w-6 h-6 text-blue-600" />
                        <span className="text-lg font-semibold text-gray-900">CrediLink</span>
                    </div>
                </div>
            </header>
            <div className="container mx-auto px-4 py-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-center text-2xl">Solicitud de Crédito - Paso {step} de 4</CardTitle>
                        {/* Progress Bar */}
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
                            <div
                                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                                style={{ width: `${(step / 4) * 100}%` }}
                            ></div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {renderStep()}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default SolicitudCredito;
