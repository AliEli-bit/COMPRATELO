import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const ProcessingSolicitud = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('PENDIENTE');
    const [error, setError] = useState(null);

    useEffect(() => {
        let intervalId;

        const checkStatus = async () => {
            try {
                const response = await api.get(`/solicitudes/${id}/estado`);
                const { estado } = response.data;

                if (estado !== status) {
                    setStatus(estado);

                    if (estado === 'APROBADO') {
                        clearInterval(intervalId);
                        triggerConfetti();
                        setTimeout(() => {
                            navigate('/mi-wallet');
                        }, 3000);
                    } else if (estado === 'RECHAZADO') {
                        clearInterval(intervalId);
                        setTimeout(() => {
                            navigate('/');
                        }, 3000);
                    }
                }
            } catch (err) {
                console.error('Error al verificar estado:', err);
                setError('Error de conexión. Intentando reconectar...');
            }
        };

        // Verificar inmediatamente y luego cada 3 segundos
        checkStatus();
        intervalId = setInterval(checkStatus, 3000);

        return () => clearInterval(intervalId);
    }, [id, navigate, status]);

    const triggerConfetti = () => {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-6">

                {status === 'PENDIENTE' && (
                    <>
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-25"></div>
                            <div className="bg-blue-50 p-6 rounded-full inline-block relative z-10">
                                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                            </div>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Procesando Solicitud</h2>
                            <p className="text-gray-600">
                                Estamos analizando tu información en tiempo real. Por favor no cierres esta ventana.
                            </p>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 overflow-hidden">
                            <div className="bg-blue-600 h-2.5 rounded-full animate-progress-indeterminate"></div>
                        </div>
                    </>
                )}

                {status === 'APROBADO' && (
                    <div className="animate-in zoom-in duration-500">
                        <div className="bg-green-50 p-6 rounded-full inline-block mb-4">
                            <CheckCircle className="w-16 h-16 text-green-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-green-700 mb-2">¡Felicidades!</h2>
                        <p className="text-gray-600 text-lg">
                            Tu crédito ha sido aprobado exitosamente.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">
                            Redirigiendo a tu Wallet...
                        </p>
                    </div>
                )}

                {status === 'RECHAZADO' && (
                    <div className="animate-in zoom-in duration-500">
                        <div className="bg-red-50 p-6 rounded-full inline-block mb-4">
                            <XCircle className="w-16 h-16 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-red-700 mb-2">Solicitud Rechazada</h2>
                        <p className="text-gray-600">
                            Lo sentimos, no pudimos aprobar tu solicitud en este momento.
                        </p>
                        <p className="text-sm text-gray-500 mt-4">
                            Volviendo al inicio...
                        </p>
                    </div>
                )}

                {error && (
                    <p className="text-sm text-red-500 mt-4">{error}</p>
                )}
            </div>
        </div>
    );
};

export default ProcessingSolicitud;
