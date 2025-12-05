import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { X, CreditCard, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '../lib/api';

// Inicializar Stripe con tu clave pública
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            color: '#32325d',
            fontFamily: '"Inter", sans-serif',
            fontSmoothing: 'antialiased',
            fontSize: '16px',
            '::placeholder': {
                color: '#aab7c4'
            }
        },
        invalid: {
            color: '#fa755a',
            iconColor: '#fa755a'
        }
    },
    hidePostalCode: false
};

const PaymentForm = ({ cuota, planId, onSuccess, onCancel }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            // 1. Crear el PaymentIntent en el backend
            const { data } = await api.post('/stripe/create-payment-intent', {
                planId,
                numeroCuota: cuota.numeroCuota
            });

            // 2. Confirmar el pago con Stripe
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
                data.clientSecret,
                {
                    payment_method: {
                        card: elements.getElement(CardElement)
                    }
                }
            );

            if (stripeError) {
                setError(stripeError.message);
                setProcessing(false);
                return;
            }

            // 3. Verificar que el pago fue exitoso
            if (paymentIntent.status === 'succeeded') {
                // 4. Confirmar el pago en el backend y actualizar el sistema
                const confirmResponse = await api.post('/stripe/confirm-payment', {
                    paymentIntentId: paymentIntent.id,
                    planId,
                    numeroCuota: cuota.numeroCuota
                });

                // 5. Llamar al callback de éxito con los datos actualizados
                onSuccess(confirmResponse.data);
            } else {
                setError('El pago no se completó correctamente');
                setProcessing(false);
            }
        } catch (err) {
            console.error('Error en el pago:', err);
            setError(err.response?.data?.message || 'Error al procesar el pago');
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información de la cuota */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Cuota #{cuota.numeroCuota}</span>
                    <span className="text-2xl font-bold text-gray-900">
                        ${cuota.monto.toFixed(2)}
                    </span>
                </div>
                <div className="text-xs text-gray-500">
                    Vencimiento: {new Date(cuota.fechaVencimiento).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                    })}
                </div>
            </div>

            {/* Card Element de Stripe */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        Información de la Tarjeta
                    </div>
                </label>
                <div className="border border-gray-300 rounded-lg p-4 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200 transition-all">
                    <CardElement options={CARD_ELEMENT_OPTIONS} />
                </div>
                <p className="mt-2 text-xs text-gray-500">
                    Para pruebas, usa: 4242 4242 4242 4242 | Cualquier fecha futura | Cualquier CVC
                </p>
            </div>

            {/* Mensaje de error */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {/* Seguridad */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <Lock className="w-4 h-4" />
                <span>Pago seguro procesado por Stripe</span>
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={processing}
                    className="flex-1"
                >
                    Cancelar
                </Button>
                <Button
                    type="submit"
                    disabled={!stripe || processing}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                    {processing ? (
                        <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Procesando...
                        </div>
                    ) : (
                        `Pagar $${cuota.monto.toFixed(2)}`
                    )}
                </Button>
            </div>
        </form>
    );
};

const PaymentModal = ({ isOpen, onClose, cuota, planId, onPaymentSuccess }) => {
    if (!isOpen || !cuota) return null;

    const handleSuccess = (data) => {
        onPaymentSuccess(data);
        onClose();
    };

    return (
        <>
            {/* Backdrop - Transparent to show background */}
            <div
                className={`fixed inset-0 bg-transparent transition-opacity duration-300 z-40 ${isOpen ? '' : 'pointer-events-none'
                    }`}
                onClick={onClose}
            />

            {/* Side Panel */}
            <div
                className={`fixed top-0 right-0 h-full w-full sm:w-[480px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <div className="h-full flex flex-col">
                    {/* Header */}
                    <div className="bg-white border-b border-gray-200 px-6 py-5 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-900">Pagar Cuota</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Content - Scrollable */}
                    <div className="flex-1 overflow-y-auto p-6">
                        <Elements stripe={stripePromise}>
                            <PaymentForm
                                cuota={cuota}
                                planId={planId}
                                onSuccess={handleSuccess}
                                onCancel={onClose}
                            />
                        </Elements>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PaymentModal;
