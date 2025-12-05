// EJEMPLO: CheckoutScreen con Stripe Real Implementado
// Este archivo muestra cómo quedaría el código con la integración completa de Stripe

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import { useCart } from '../context/CartContext';
import api from '../services/api';

export default function CheckoutScreenWithStripe({ navigation }) {
    const { cartItems, getCartTotal, clearCart } = useCart();
    const { confirmPayment } = useStripe(); // Hook de Stripe
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Datos de financiamiento
    const [financingData, setFinancingData] = useState(null);

    // Datos de ubicación
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [useCurrentLocation, setUseCurrentLocation] = useState(false);

    // Datos de pago - Stripe CardField
    const [cardDetails, setCardDetails] = useState(null);
    const [paymentIntent, setPaymentIntent] = useState(null);

    useEffect(() => {
        calculateFinancing();
    }, []);

    const calculateFinancing = () => {
        const total = getCartTotal();
        const initialPayment = total * 0.30;
        const financed = total * 0.70;

        setFinancingData({
            total,
            initialPayment,
            financed,
        });
    };

    const syncCartWithBackend = async () => {
        try {
            await api.delete('/carrito/vaciar');

            for (const item of cartItems) {
                await api.post('/carrito/agregar', {
                    productoId: item._id,
                    cantidad: item.quantity
                });
            }

            console.log('✅ Carrito sincronizado con el backend');
            return true;
        } catch (error) {
            console.error('❌ Error syncing cart:', error);
            throw error;
        }
    };

    const handleContinueToPayment = async () => {
        if (!deliveryAddress.trim() && !useCurrentLocation) {
            Alert.alert('Error', 'Por favor ingresa una dirección de entrega');
            return;
        }

        try {
            setLoading(true);

            // Sincronizar carrito con el backend
            await syncCartWithBackend();

            // Crear Payment Intent en el servidor
            const response = await api.post('/carrito/crear-pago', {
                direccionEnvio: {
                    calle: deliveryAddress || 'Ubicación actual',
                    ciudad: 'Santa Cruz',
                    estado: 'Santa Cruz',
                    codigoPostal: '0000',
                    pais: 'Bolivia',
                    latitud: -17.7863,
                    longitud: -63.1812
                },
                datosContacto: {
                    nombre: 'Cliente',
                    telefono: '00000000',
                    email: 'cliente@example.com'
                }
            });

            console.log('✅ Payment Intent creado:', response.data.clientSecret);
            setPaymentIntent(response.data);
            setCurrentStep(3);
        } catch (error) {
            console.error('❌ Error creating payment intent:', error);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'No se pudo procesar el pago'
            );
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        // Validar que la tarjeta esté completa
        if (!cardDetails?.complete) {
            Alert.alert('Error', 'Por favor completa todos los datos de la tarjeta');
            return;
        }

        try {
            setLoading(true);

            console.log('💳 Iniciando proceso de pago con Stripe...');
            console.log('Client Secret:', paymentIntent?.clientSecret);
            console.log('Orden ID:', paymentIntent?.ordenId);

            // PASO 1: Confirmar el pago con Stripe
            const { error, paymentIntent: confirmedPayment } = await confirmPayment(
                paymentIntent.clientSecret,
                {
                    paymentMethodType: 'Card',
                }
            );

            // Manejar errores de Stripe
            if (error) {
                console.error('❌ Error de Stripe:', error);
                Alert.alert(
                    'Error de Pago',
                    error.message || 'No se pudo procesar el pago con Stripe'
                );
                return;
            }

            console.log('✅ Pago confirmado en Stripe:', confirmedPayment.status);

            // PASO 2: Verificar que el pago fue exitoso
            if (confirmedPayment.status === 'succeeded') {
                console.log('💰 Pago exitoso, confirmando en el servidor...');

                // PASO 3: Notificar al servidor que el pago fue exitoso
                const confirmResponse = await api.post('/carrito/confirmar-pago', {
                    ordenId: paymentIntent.ordenId,
                    paymentIntentId: confirmedPayment.id,
                });

                console.log('✅ Orden confirmada en el servidor:', confirmResponse.data);

                // PASO 4: Mostrar mensaje de éxito
                Alert.alert(
                    '¡Compra exitosa! 🎉',
                    `Tu pedido ha sido procesado correctamente.\n\n` +
                    `💳 Total pagado: $${financingData?.initialPayment.toFixed(2)}\n` +
                    `📊 Financiado: $${financingData?.financed.toFixed(2)}\n\n` +
                    `Recibirás un correo con los detalles de tu pedido.`,
                    [{
                        text: 'OK',
                        onPress: () => {
                            clearCart();
                            navigation.navigate('Providers');
                        }
                    }]
                );

            } else if (confirmedPayment.status === 'requires_action') {
                // El pago requiere autenticación adicional (3D Secure)
                Alert.alert(
                    'Autenticación Requerida',
                    'Tu banco requiere verificación adicional. Por favor completa la autenticación.'
                );
            } else {
                // Otro estado del pago
                Alert.alert(
                    'Pago Pendiente',
                    `Estado del pago: ${confirmedPayment.status}\n\nPor favor contacta a soporte.`
                );
            }

        } catch (error) {
            console.error('❌ Error en el proceso de pago:', error);
            Alert.alert(
                'Error',
                error.response?.data?.message || error.message || 'No se pudo procesar el pago'
            );
        } finally {
            setLoading(false);
        }
    };

    const renderPaymentStep = () => (
        <View style={styles.stepContent}>
            {/* Financing Alert */}
            <View style={styles.financingCard}>
                <View style={styles.financingHeader}>
                    <MaterialCommunityIcons name="check-circle" size={20} color="#10b981" />
                    <View style={styles.financingHeaderText}>
                        <Text style={styles.financingTitle}>Financiamiento CrediLink Disponible</Text>
                        <Text style={styles.financingSubtitle}>
                            Paga solo el 30%, el resto lo financia CrediLink automáticamente
                        </Text>
                    </View>
                </View>
            </View>

            {/* Summary Details */}
            <View style={styles.summaryDetails}>
                <View style={styles.summaryDetailRow}>
                    <Text style={styles.summaryDetailLabel}>Total de la compra:</Text>
                    <Text style={styles.summaryDetailValue}>${financingData?.total.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryDetailRow}>
                    <Text style={styles.summaryDetailLabel}>Pago inicial (30%):</Text>
                    <Text style={styles.summaryDetailValue}>${financingData?.initialPayment.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryDetailRow}>
                    <Text style={styles.summaryDetailLabelFinanced}>Financiado con CrediLink (70%):</Text>
                    <Text style={styles.summaryDetailValueFinanced}>${financingData?.financed.toFixed(2)}</Text>
                </View>
            </View>

            {/* Pay Now Card */}
            <View style={styles.payNowCardLarge}>
                <Text style={styles.payNowLabelLarge}>Pagar ahora:</Text>
                <Text style={styles.payNowAmountLarge}>${financingData?.initialPayment.toFixed(2)}</Text>
            </View>

            {/* Stripe CardField - Reemplaza los inputs manuales */}
            <View style={styles.cardFormSection}>
                <Text style={styles.cardFormTitle}>Datos de la Tarjeta</Text>
                <CardField
                    postalCodeEnabled={false}
                    placeholders={{
                        number: '4242 4242 4242 4242',
                        expiration: 'MM/AA',
                        cvc: 'CVC',
                    }}
                    cardStyle={{
                        backgroundColor: '#FFFFFF',
                        textColor: '#1e293b',
                        borderWidth: 1,
                        borderColor: '#e2e8f0',
                        borderRadius: 10,
                        fontSize: 16,
                    }}
                    style={{
                        width: '100%',
                        height: 50,
                        marginVertical: 16,
                    }}
                    onCardChange={(details) => {
                        console.log('Card details:', details);
                        setCardDetails(details);
                    }}
                />

                {/* Indicador de validez de la tarjeta */}
                {cardDetails && (
                    <View style={styles.cardStatus}>
                        {cardDetails.complete ? (
                            <View style={styles.cardStatusValid}>
                                <MaterialCommunityIcons name="check-circle" size={16} color="#10b981" />
                                <Text style={styles.cardStatusTextValid}>Tarjeta válida</Text>
                            </View>
                        ) : (
                            <View style={styles.cardStatusInvalid}>
                                <MaterialCommunityIcons name="alert-circle" size={16} color="#f59e0b" />
                                <Text style={styles.cardStatusTextInvalid}>Completa los datos de la tarjeta</Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Info de tarjetas de prueba */}
                <View style={styles.testCardInfo}>
                    <MaterialCommunityIcons name="information-outline" size={16} color="#64748b" />
                    <Text style={styles.testCardInfoText}>
                        Usa 4242 4242 4242 4242 para pruebas
                    </Text>
                </View>
            </View>

            {/* Payment Button */}
            <TouchableOpacity
                style={[
                    styles.paymentButton,
                    (loading || !cardDetails?.complete) && styles.paymentButtonDisabled
                ]}
                onPress={handlePayment}
                disabled={loading || !cardDetails?.complete}
            >
                {loading ? (
                    <ActivityIndicator color="#ffffff" />
                ) : (
                    <>
                        <MaterialCommunityIcons name="credit-card" size={20} color="#ffffff" />
                        <Text style={styles.paymentButtonText}>
                            Pagar ${financingData?.initialPayment.toFixed(2)} ahora (30%)
                        </Text>
                    </>
                )}
            </TouchableOpacity>

            {/* Back Button */}
            <TouchableOpacity
                style={styles.backButtonCenter}
                onPress={() => setCurrentStep(2)}
            >
                <Text style={styles.backButtonTextCenter}>Volver</Text>
            </TouchableOpacity>
        </View>
    );

    // ... resto del código (renderStepIndicator, renderSummaryStep, renderLocationStep, etc.)

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            {/* ... header y steps ... */}
            <ScrollView>
                {currentStep === 3 && renderPaymentStep()}
            </ScrollView>
        </SafeAreaView>
    );
}

// Estilos adicionales para el CardField
const additionalStyles = StyleSheet.create({
    cardStatus: {
        marginTop: -8,
        marginBottom: 16,
    },
    cardStatusValid: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    cardStatusTextValid: {
        fontSize: 13,
        color: '#10b981',
        fontWeight: '600',
    },
    cardStatusInvalid: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    cardStatusTextInvalid: {
        fontSize: 13,
        color: '#f59e0b',
        fontWeight: '600',
    },
    testCardInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: 12,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        marginBottom: 16,
    },
    testCardInfoText: {
        fontSize: 12,
        color: '#64748b',
    },
});

// ... resto de los estilos existentes
