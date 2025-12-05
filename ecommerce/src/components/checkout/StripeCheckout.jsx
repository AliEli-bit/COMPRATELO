import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCarrito } from '../../context/CarritoContext';
import { Loader2, CheckCircle, AlertCircle, MapPin } from 'lucide-react';
import { toast } from 'react-toastify';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UbicacionSelector from './UbicacionSelector';

// Inicializar Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#1f2937',
      fontFamily: '"Inter", sans-serif',
      fontSize: '16px',
      '::placeholder': { color: '#9ca3af' },
    },
    invalid: {
      color: '#ef4444',
      iconColor: '#ef4444',
    },
  },
};

const CheckoutForm = ({ onSuccess, total, desglose, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { crearPago, confirmarPago } = useCarrito();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState('ubicacion'); // ubicacion, payment, success
  const [mostrarSelectorUbicacion, setMostrarSelectorUbicacion] = useState(true);
  const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState(null);
  const [financiamiento, setFinanciamiento] = useState({
    activo: true,
    mensaje: "Paga solo el 30% ahora, el 70% se financia automáticamente",
    monto_total: total,
    pago_inicial: total * 0.30,
    monto_financiado: total * 0.70
  });
  const [montoAPagar, setMontoAPagar] = useState(total * 0.30);

  // Obtener datos del usuario autenticado desde localStorage
  const getUserData = () => {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return {
          nombre: user.nombre || 'Cliente',
          email: user.email || 'cliente@ejemplo.com',
          telefono: user.telefono || '0000000000',
        };
      }
    } catch (error) {
      console.error('Error al obtener datos del usuario:', error);
    }
    // Valores por defecto si no hay usuario
    return {
      nombre: 'Cliente',
      email: 'cliente@ejemplo.com',
      telefono: '0000000000',
    };
  };

  // Datos de envío con información real del usuario
  const [datosEnvio, setDatosEnvio] = useState({
    ...getUserData(),
    calle: 'Dirección Desconocida',
    ciudad: 'Ciudad',
    estado: 'Estado',
    codigoPostal: '00000',
    latitud: '-17.7863',
    longitud: '-63.1812'
  });

  const handleUbicacionSeleccionada = (ubicacion) => {
    setUbicacionSeleccionada(ubicacion);
    setDatosEnvio(prev => ({
      ...prev,
      calle: ubicacion.direccion,
      latitud: ubicacion.latitud.toString(),
      longitud: ubicacion.longitud.toString()
    }));
    setMostrarSelectorUbicacion(false);
    setStep('payment');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    try {
      const pagoResult = await crearPago({
        direccionEnvio: {
          calle: datosEnvio.calle,
          ciudad: datosEnvio.ciudad,
          estado: datosEnvio.estado,
          codigoPostal: datosEnvio.codigoPostal,
          latitud: datosEnvio.latitud,
          longitud: datosEnvio.longitud
        },
        datosContacto: {
          nombre: datosEnvio.nombre,
          email: datosEnvio.email,
          telefono: datosEnvio.telefono,
        },
        financiamiento: true, // Solicitar financiamiento por defecto
      });

      if (!pagoResult.success) {
        setError(pagoResult.message);
        setLoading(false);
        return;
      }

      // Actualizar información de financiamiento si está disponible
      if (pagoResult.financiamiento && pagoResult.financiamiento.activo) {
        setFinanciamiento(pagoResult.financiamiento);
        setMontoAPagar(pagoResult.financiamiento.pago_inicial);

        toast.info(pagoResult.financiamiento.mensaje, {
          position: "top-right",
          autoClose: 6000,
        });
      } else {
        // Reset si no hay financiamiento
        setFinanciamiento(null);
        setMontoAPagar(total);
      }

      const result = await stripe.confirmCardPayment(pagoResult.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: datosEnvio.nombre,
            email: datosEnvio.email,
            phone: datosEnvio.telefono,
          },
        },
      });

      if (result.error) {
        setError(result.error.message);
      } else {
        const confirmResult = await confirmarPago(pagoResult.ordenId, result.paymentIntent.id);

        if (confirmResult.success) {
          toast.success('¡Pago realizado con éxito!', {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });

          setStep('success');
          onSuccess(confirmResult.orden);
        } else {
          setError(confirmResult.message);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="p-6 text-center relative overflow-hidden">
        {/* Confetti Animation */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10%',
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][Math.floor(Math.random() * 5)],
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        {/* Success Icon with Animation */}
        <div className="relative z-10 mb-6">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 animate-scale-in">
            <CheckCircle className="w-16 h-16 text-green-500 animate-check" />
          </div>
        </div>

        <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3 animate-fade-in">
          {financiamiento && financiamiento.activo ? '¡Compra Exitosa!' : '¡Pago Exitoso!'}
        </h2>

        {financiamiento && financiamiento.activo ? (
          <div className="space-y-4 mb-6 animate-slide-up">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-lg font-semibold text-gray-900">Pago Procesado</p>
              </div>
              <p className="text-gray-700 mb-4">
                Has pagado <span className="font-bold text-gray-900">${financiamiento.pago_inicial.toFixed(2)}</span> (30%) con tu tarjeta
              </p>

              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-semibold text-gray-900">Financiamiento Automático</p>
                </div>
                <p className="text-sm text-gray-700">
                  El <span className="font-bold">70% restante</span> (${financiamiento.monto_financiado.toFixed(2)}) ha sido financiado desde tu CrediLink Wallet
                </p>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 font-medium">
                ✨ Tu pedido está siendo procesado y recibirás una confirmación por email
              </p>
            </div>
          </div>
        ) : (
          <p className="text-gray-600 mb-6 animate-fade-in">Tu compra ha sido procesada correctamente.</p>
        )}

        <div className="flex flex-col gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          {financiamiento && financiamiento.activo && (
            <button
              onClick={() => window.location.href = '/mis-planes-pago'}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Ver Mi Plan de Pagos
            </button>
          )}
          <button
            onClick={() => window.location.href = '/mis-pedidos'}
            className="bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white px-6 py-3 rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Ver Mis Pedidos
          </button>
          <button
            onClick={() => onClose()}
            className="text-gray-600 hover:text-gray-800 px-6 py-2 rounded-xl transition-colors duration-300"
          >
            Continuar Comprando
          </button>
        </div>

        <style jsx>{`
          @keyframes confetti {
            0% {
              transform: translateY(0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(100vh) rotate(720deg);
              opacity: 0;
            }
          }
          @keyframes scale-in {
            0% {
              transform: scale(0);
              opacity: 0;
            }
            50% {
              transform: scale(1.1);
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
          @keyframes check {
            0% {
              transform: scale(0);
              opacity: 0;
            }
            50% {
              transform: scale(1.2);
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
          @keyframes fade-in {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          @keyframes slide-up {
            from {
              transform: translateY(20px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
          .animate-confetti {
            animation: confetti linear infinite;
          }
          .animate-scale-in {
            animation: scale-in 0.5s ease-out;
          }
          .animate-check {
            animation: check 0.6s ease-out 0.2s both;
          }
          .animate-fade-in {
            animation: fade-in 0.6s ease-out 0.3s both;
          }
          .animate-slide-up {
            animation: slide-up 0.6s ease-out both;
          }
        `}</style>
      </div>
    );
  }

  // Mostrar selector de ubicación primero
  if (step === 'ubicacion' && mostrarSelectorUbicacion) {
    return (
      <UbicacionSelector
        onUbicacionSeleccionada={handleUbicacionSeleccionada}
        onClose={onClose}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="h-full flex flex-col">
      {/* Ubicación seleccionada */}
      {ubicacionSeleccionada && (
        <div className="bg-green-50 border-b border-green-200 p-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-green-900">Ubicación de entrega:</p>
              <p className="text-sm text-green-700 mt-1">{ubicacionSeleccionada.direccion}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMostrarSelectorUbicacion(true);
                setStep('ubicacion');
              }}
              className="text-sm text-green-600 hover:text-green-700 font-medium underline"
            >
              Cambiar
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Datos de la Tarjeta
          </label>
          <div className="px-3 py-3 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-transparent bg-white shadow-sm">
            <CardElement options={CARD_ELEMENT_OPTIONS} />
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-xl space-y-2">
          {financiamiento && financiamiento.activo ? (
            <>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-semibold text-green-800">
                    Financiamiento CrediLink Disponible
                  </span>
                </div>
                <p className="text-xs text-green-700 mb-2">
                  {financiamiento.mensaje}
                </p>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total de la compra:</span>
                <span>${financiamiento.monto_total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Pago inicial (30%):</span>
                <span className="font-semibold text-gray-900">${financiamiento.pago_inicial.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Financiado con CrediLink (70%):</span>
                <span>${financiamiento.monto_financiado.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
                <span className="text-gray-900">Pagar ahora:</span>
                <span className="text-gray-900">${financiamiento.pago_inicial.toFixed(2)}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal:</span>
                <span>${desglose.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
                <span className="text-gray-900">Total:</span>
                <span className="text-gray-900">${total.toFixed(2)}</span>
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="flex items-center text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}
      </div>

      <div className="p-6 border-t border-gray-200 bg-white">
        <button
          type="submit"
          disabled={loading || !stripe}
          className="w-full bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white py-3 rounded-xl transition-all duration-300 font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 className="animate-spin w-4 h-4 mr-2" />}
          {financiamiento && financiamiento.activo
            ? `Pagar $${financiamiento.pago_inicial.toFixed(2)} ahora (30%)`
            : `Pagar $${total.toFixed(2)}`
          }
        </button>
      </div>
    </form>
  );
};

export default function StripeCheckout({ isOpen, onClose, onSuccess }) {
  const { total } = useCarrito();

  if (!isOpen) return null;

  const desglose = {
    subtotal: total,
    impuestos: total * 0.16,
    envio: 0, // Sin costo de envío
    total: total + total * 0.16, // Total sin envío
  };

  return (
    <div className="w-full h-full">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{ zIndex: 9999 }}
      />

      <Elements stripe={stripePromise}>
        <CheckoutForm
          onSuccess={onSuccess}
          total={desglose.total}
          desglose={desglose}
          onClose={onClose}
        />
      </Elements>
    </div>
  );
}
