// ecommerce/src/components/carrito/CarritoMejorado.jsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { X, Plus, Minus, Trash2, ShoppingCart, CreditCard, Package } from 'lucide-react';
import { Button } from '../ui/button';
import { useCarritoAvanzado } from '../../hooks/useCarritoAvanzado';
import StripeCheckout from '../checkout/StripeCheckout';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useNavigate } from 'react-router-dom';
import OrderTracking from '../order/OrderTracking';
import api from '../../lib/api';

// Inicializar Stripe (con tu clave pública de entorno)
const stripePromise = loadStripe('pk_test_51RUpeqGbqqKeGkYdc0b9t7UGY6JZjAnVo7oEQO23HBJnLJmC7H8LxzIFfreHLjdWCHQuPyM3m2XsaNqN7lwKIoNQ00Y0ENiARD');

const CarritoMejorado = () => {
  const {
    items,
    total,
    cantidadItems,
    loading,
    error,
    isCartOpen,
    setIsCartOpen,
    totales,
    actualizarCantidad,
    eliminarConNotificacion,
    vaciarCarrito,
    notifications
  } = useCarritoAvanzado();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [showDeliverySimulation, setShowDeliverySimulation] = useState(false);
  const [showOrderTracking, setShowOrderTracking] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [fetchError, setFetchError] = useState(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [wallet, setWallet] = useState(null);
  const [hasActiveCredit, setHasActiveCredit] = useState(false);
  const navigate = useNavigate();

  // Verificar si el usuario tiene crédito activo
  useEffect(() => {
    const checkCreditStatus = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setHasActiveCredit(false);
        setWallet(null);
        return;
      }

      try {
        const response = await api.get('/wallet/mi-wallet');
        const walletData = response.data;

        if (walletData && (walletData.credit_status === 'ACTIVE' || walletData.limiteCredito > 0)) {
          setHasActiveCredit(true);
          setWallet(walletData);
        } else {
          setHasActiveCredit(false);
          setWallet(null);
        }
      } catch (error) {
        // Si no tiene wallet, no tiene crédito activo
        setHasActiveCredit(false);
        setWallet(null);
      }
    };

    checkCreditStatus();
    // Verificar cada 5 segundos por si cambia el estado
    const interval = setInterval(checkCreditStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Calcular información de financiamiento
  const infoFinanciamiento = useMemo(() => {
    if (!hasActiveCredit || !wallet || !totales || !totales.total) {
      return null;
    }

    const totalCalculado = totales.total;
    const TASA_PAGO_INICIAL = 0.30;
    const pagoInicial = Math.round((totalCalculado * TASA_PAGO_INICIAL) * 100) / 100;
    const montoFinanciado = Math.round((totalCalculado - pagoInicial) * 100) / 100;

    // Validar que tenga saldo suficiente
    if (wallet.saldoDisponible < montoFinanciado) {
      return null; // No puede usar financiamiento si no tiene saldo
    }

    return {
      activo: true,
      pago_inicial: pagoInicial,
      monto_financiado: montoFinanciado,
      monto_total: totalCalculado
    };
  }, [hasActiveCredit, wallet, totales]);

  const handleCantidadChange = async (productoId, nuevaCantidad) => {
    if (nuevaCantidad < 1) {
      const item = items.find(item =>
        (item.producto._id || item.producto.id) === productoId
      );
      if (item) {
        await eliminarConNotificacion(productoId, item.producto.nombre);
      }
    } else {
      await actualizarCantidad(productoId, nuevaCantidad);
    }
  };

  const handleSuccess = (orden) => {
    setOrderId(orden._id);
    setOrderDetails(orden);
    setShowOrderTracking(true);
    if (orden._id) {
      localStorage.setItem('lastOrderId', orden._id);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(price);
  };

  const CartButton = () => (
    <button
      onClick={() => setIsCartOpen(true)}
      className="fixed bottom-6 right-6 bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 z-40 flex items-center gap-2"
    >
      <ShoppingCart className="w-6 h-6" />
      {cantidadItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
          {cantidadItems}
        </span>
      )}
    </button>
  );

  const Notifications = () => (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`px-4 py-2 rounded-xl shadow-lg text-white text-sm transition-all duration-300 ${notification.type === 'error'
            ? 'bg-red-500'
            : 'bg-green-500'
            }`}
        >
          {notification.message}
        </div>
      ))}
    </div>
  );

  const fetchOrder = async () => {
    if (!orderId) return;

    setIsLoadingOrder(true);
    setFetchError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No has iniciado sesión. Por favor, inicia sesión para ver el seguimiento de tu pedido.');
      }

      console.log('Fetching order with ID:', orderId);

      // Mejorar la URL - asegurarse de que sea correcta
      const apiUrl = `/api/ordenes/${orderId}`;
      console.log('API URL:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      // Verificar si la respuesta es exitosa
      if (!response.ok) {
        // Intentar obtener el mensaje de error
        let errorMessage;
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          errorMessage = errorData.message || `Error HTTP ${response.status}`;
        } else {
          // Si no es JSON, obtener el texto completo
          const errorText = await response.text();
          errorMessage = `Error HTTP ${response.status}: ${errorText || 'Respuesta no válida del servidor'}`;
        }

        throw new Error(errorMessage);
      }

      // Verificar que la respuesta sea JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error('Respuesta no JSON recibida:', responseText);
        throw new Error('El servidor devolvió contenido no válido. Respuesta esperada: JSON');
      }

      const data = await response.json();
      console.log('Order data received:', data);

      setOrderDetails(data);
      setFetchError(null);

    } catch (err) {
      console.error('Error fetching order:', err);
      setFetchError(err.message);

      // Si el error es de autenticación, limpiar el token
      if (err.message.includes('401') || err.message.includes('iniciado sesión')) {
        localStorage.removeItem('token');
      }
    } finally {
      setIsLoadingOrder(false);
    }
  };

  // Efecto para cargar la orden cuando se muestra el tracking
  useEffect(() => {
    if (showOrderTracking && orderId && !orderDetails) {
      fetchOrder();
    }
  }, [showOrderTracking, orderId, orderDetails]);

  if (showOrderTracking) {
    return (
      <OrderTracking
        orderId={orderId}
        orderDetails={orderDetails}
        onClose={() => {
          setShowOrderTracking(false);
          setIsCartOpen(false);
          vaciarCarrito();
          setOrderDetails(null);
          setFetchError(null);
        }}
        error={fetchError}
        isLoading={isLoadingOrder}
        onRetry={fetchOrder}
      />
    );
  }

  if (!isCartOpen && !isCheckoutOpen) {
    return (
      <>
        <CartButton />
        <Notifications />
      </>
    );
  }

  return (
    <>
      <Notifications />

      {/* Fondo opaco al hacer clic para cerrar */}
      {!isCheckoutOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      {/* Panel derecho */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-white/95 backdrop-blur-sm shadow-xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col">
        {/* Encabezado */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            {isCheckoutOpen ? 'Finalizar Compra' : 'Carrito de Compras'}
          </h2>
          <button
            onClick={() => {
              if (isCheckoutOpen) {
                setIsCheckoutOpen(false);
              } else {
                setIsCartOpen(false);
              }
            }}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-300"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto">
          {isCheckoutOpen ? (
            <Elements stripe={stripePromise}>
              <StripeCheckout
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                onSuccess={handleSuccess}
                total={totales.total}
                desglose={totales}
              />
            </Elements>
          ) : (
            loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900"></div>
              </div>
            ) : error ? (
              <div className="p-6 text-center text-red-500 bg-red-50/80 backdrop-blur-sm rounded-xl mx-4">
                <p>{error}</p>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 p-6">
                <Package className="w-16 h-16 mb-4 opacity-50" />
                <p className="text-lg mb-2">Tu carrito está vacío</p>
                <p className="text-sm text-center">
                  Agrega algunos productos para continuar con tu compra
                </p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.producto._id || item.producto.id}
                    className="flex items-center space-x-4 p-4 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl hover:shadow-md transition-all duration-300"
                  >
                    <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {item.producto.imagenes && item.producto.imagenes.length > 0 ? (
                        <img
                          src={item.producto.imagenes[0].url}
                          alt={item.producto.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {item.producto.nombre}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {formatPrice(item.precioUnitario)} por {item.producto.unidad}
                      </p>
                      <p className="text-sm font-medium text-gray-900">
                        Subtotal: {formatPrice(item.subtotal)}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCantidadChange(
                          item.producto._id || item.producto.id,
                          item.cantidad - 1
                        )}
                        className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-300"
                      >
                        <Minus className="w-4 h-4 text-gray-600" />
                      </button>

                      <span className="w-12 text-center font-medium text-gray-700">
                        {item.cantidad}
                      </span>

                      <button
                        onClick={() => handleCantidadChange(
                          item.producto._id || item.producto.id,
                          item.cantidad + 1
                        )}
                        className="p-1 hover:bg-gray-100 rounded-lg transition-colors duration-300"
                      >
                        <Plus className="w-4 h-4 text-gray-600" />
                      </button>

                      <button
                        onClick={() => eliminarConNotificacion(
                          item.producto._id || item.producto.id,
                          item.producto.nombre
                        )}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-lg transition-colors duration-300 ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        {/* Pie de carrito (solo cuando no está en checkout) */}
        {!isCheckoutOpen && items.length > 0 && (
          <div className="border-t border-gray-200 p-6 space-y-4 bg-gray-50/80 backdrop-blur-sm">
            <div className="space-y-2 text-sm">
              {infoFinanciamiento && infoFinanciamiento.activo ? (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-xs font-semibold text-green-800">
                        Financiamiento CrediLink Disponible
                      </span>
                    </div>
                    <p className="text-xs text-green-700">
                      Paga solo el 30% ahora, el 70% se financia automáticamente
                    </p>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Total de la compra:</span>
                    <span>{formatPrice(infoFinanciamiento.monto_total)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Pago inicial (30%):</span>
                    <span className="font-semibold text-gray-900">{formatPrice(infoFinanciamiento.pago_inicial)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Financiado con CrediLink (70%):</span>
                    <span>{formatPrice(infoFinanciamiento.monto_financiado)}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-lg">
                    <span className="text-gray-900">Pagar ahora:</span>
                    <span className="text-gray-900">{formatPrice(infoFinanciamiento.pago_inicial)}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>{formatPrice(totales.subtotal)}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-lg">
                    <span className="text-gray-900">Total:</span>
                    <span className="text-gray-900">{formatPrice(totales.total)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2">
              <Button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white"
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  {infoFinanciamiento && infoFinanciamiento.activo
                    ? `Pagar ${formatPrice(infoFinanciamiento.pago_inicial)} ahora (30%)`
                    : `Proceder al Pago ${formatPrice(totales.total)}`
                  }
                </div>
              </Button>

              <Button
                variant="outline"
                onClick={() => setIsCartOpen(false)}
                className="w-full border-gray-200 hover:bg-gray-50 transition-colors duration-300"
              >
                Continuar Comprando
              </Button>

              {items.length > 1 && (
                <Button
                  variant="ghost"
                  onClick={vaciarCarrito}
                  className="w-full text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors duration-300"
                >
                  Vaciar Carrito
                </Button>
              )}
            </div>

          </div>
        )}
      </div>
    </>
  );
};

export default CarritoMejorado;