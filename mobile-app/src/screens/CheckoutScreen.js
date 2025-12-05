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

export default function CheckoutScreen({ navigation }) {
    const { cartItems, getCartTotal, clearCart } = useCart();
    const { confirmPayment } = useStripe(); // Hook de Stripe
    const [currentStep, setCurrentStep] = useState(1); // 1: Resumen, 2: Ubicación, 3: Pago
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
        const initialPayment = total * 0.30; // 30% pago inicial
        const financed = total * 0.70; // 70% financiado por CrediLink

        setFinancingData({
            total,
            initialPayment,
            financed,
        });
    };

    const handleContinueToLocation = () => {
        setCurrentStep(2);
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
            return true;
        } catch (error) {
            console.error('Error syncing cart:', error);
            throw error;
        }
    };

    const handleContinueToPayment = async () => {
        if (!deliveryAddress.trim() && !useCurrentLocation) {
            Alert.alert('Falta información', 'Por favor ingresa una dirección de entrega o selecciona tu ubicación.');
            return;
        }

        try {
            setLoading(true);
            await syncCartWithBackend();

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

            setPaymentIntent(response.data);
            setCurrentStep(3);
        } catch (error) {
            console.error('Error creating payment intent:', error);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'No se pudo procesar la solicitud. Intenta nuevamente.'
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

            console.log('✅ Pago confirmado en Stripe (sin errores)');
            console.log('🔍 PaymentIntent ID:', confirmedPayment?.id);

            // PASO 2: Si no hubo error, el pago fue exitoso
            // En Stripe React Native, si confirmPayment no devuelve error, el pago fue procesado
            console.log('💰 Pago exitoso, confirmando en el servidor...');

            try {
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
            } catch (confirmError) {
                console.error('❌ Error al confirmar en el servidor:', confirmError);
                Alert.alert(
                    'Advertencia',
                    'El pago fue procesado pero hubo un problema al confirmar la orden. Por favor contacta a soporte con el ID de pago: ' + confirmedPayment.id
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

    // Componente de Pasos Minimalista
    const renderStepIndicator = () => (
        <View style={styles.stepsContainer}>
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, currentStep >= 1 && styles.stepDotActive]} />
                <Text style={[styles.stepText, currentStep >= 1 && styles.stepTextActive]}>Resumen</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, currentStep >= 2 && styles.stepDotActive]} />
                <Text style={[styles.stepText, currentStep >= 2 && styles.stepTextActive]}>Envío</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, currentStep >= 3 && styles.stepDotActive]} />
                <Text style={[styles.stepText, currentStep >= 3 && styles.stepTextActive]}>Pago</Text>
            </View>
        </View>
    );

    const renderSummaryStep = () => (
        <View style={styles.contentContainer}>
            <Text style={styles.pageTitle}>Resumen de Compra</Text>

            {/* Banner de Financiamiento (Estilo de la imagen) */}
            <View style={styles.financingBanner}>
                <MaterialCommunityIcons name="check-decagram" size={20} color="#15803d" />
                <View style={styles.financingBannerText}>
                    <Text style={styles.financingBannerTitle}>Financiamiento CrediLink Disponible</Text>
                    <Text style={styles.financingBannerSubtitle}>
                        Paga solo el 30% ahora, el 70% se financia automáticamente.
                    </Text>
                </View>
            </View>

            {/* Tarjeta de Resumen Limpia */}
            <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Total de la compra</Text>
                    <Text style={styles.summaryValue}>${financingData?.total.toFixed(2)}</Text>
                </View>
                <View style={[styles.summaryRow, { marginTop: 12 }]}>
                    <Text style={styles.summaryLabelHighlight}>Pago inicial (30%)</Text>
                    <Text style={styles.summaryValueHighlight}>${financingData?.initialPayment.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabelFinanced}>Financiado (70%)</Text>
                    <Text style={styles.summaryValueFinanced}>${financingData?.financed.toFixed(2)}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>A pagar ahora:</Text>
                    <Text style={styles.totalAmount}>${financingData?.initialPayment.toFixed(2)}</Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleContinueToLocation}
            >
                <Text style={styles.primaryButtonText}>Continuar al Envío</Text>
                <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.textButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.textButtonLabel}>Volver al Carrito</Text>
            </TouchableOpacity>
        </View>
    );

    const renderLocationStep = () => (
        <View style={styles.contentContainer}>
            <Text style={styles.pageTitle}>Ubicación de Entrega</Text>

            {/* Botón Estilo Imagen: "Usar Mi Ubicación Actual" */}
            <TouchableOpacity
                style={[
                    styles.locationOptionButton,
                    useCurrentLocation && styles.locationOptionActive
                ]}
                onPress={() => setUseCurrentLocation(!useCurrentLocation)}
            >
                <MaterialCommunityIcons
                    name="crosshairs-gps"
                    size={20}
                    color={useCurrentLocation ? "#fff" : "#0A2540"}
                />
                <Text style={[
                    styles.locationOptionText,
                    useCurrentLocation && styles.locationOptionTextActive
                ]}>
                    Usar Mi Ubicación Actual
                </Text>
            </TouchableOpacity>

            {/* Placeholder Mapa Limpio */}
            <View style={styles.mapContainer}>
                <View style={styles.mapPlaceholderContent}>
                    <MaterialCommunityIcons name="map-marker-radius" size={48} color="#cbd5e1" />
                    <Text style={styles.mapText}>Mapa Interactivo</Text>
                    <Text style={styles.mapSubText}>Selecciona tu punto de entrega</Text>
                </View>
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>O ingresa la dirección manualmente</Text>
                <TextInput
                    style={styles.cleanInput}
                    placeholder="Ej. Calle 5 Oeste, Equipetrol"
                    placeholderTextColor="#94a3b8"
                    value={deliveryAddress}
                    onChangeText={setDeliveryAddress}
                />
            </View>

            <TouchableOpacity
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={handleContinueToPayment}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <Text style={styles.primaryButtonText}>Confirmar Ubicación</Text>
                        <MaterialCommunityIcons name="check" size={18} color="#fff" />
                    </>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.textButton}
                onPress={() => setCurrentStep(1)}
            >
                <Text style={styles.textButtonLabel}>Volver</Text>
            </TouchableOpacity>
        </View>
    );

    const renderPaymentStep = () => (
        <View style={styles.contentContainer}>
            <Text style={styles.pageTitle}>Detalles del Pago</Text>

            {/* Resumen Compacto */}
            <View style={styles.compactSummary}>
                <View style={styles.compactRow}>
                    <Text style={styles.compactLabel}>A pagar hoy:</Text>
                    <Text style={styles.compactValue}>${financingData?.initialPayment.toFixed(2)}</Text>
                </View>
                <Text style={styles.compactSubtext}>
                    El resto (${financingData?.financed.toFixed(2)}) se pagará en cuotas.
                </Text>
            </View>

            {/* Formulario Tarjeta con Stripe CardField */}
            <View style={styles.formContainer}>
                <Text style={styles.formTitle}>Datos de la Tarjeta</Text>

                {/* Stripe CardField */}
                <CardField
                    postalCodeEnabled={false}
                    placeholders={{
                        number: '4242 4242 4242 4242',
                        expiration: 'MM/AA',
                        cvc: 'CVC',
                    }}
                    cardStyle={{
                        backgroundColor: '#FFFFFF',
                        textColor: '#0A2540',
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
                                <Text style={styles.cardStatusTextValid}>Tarjeta válida ✓</Text>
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

            <TouchableOpacity
                style={[
                    styles.primaryButton,
                    (loading || !cardDetails?.complete) && styles.buttonDisabled
                ]}
                onPress={handlePayment}
                disabled={loading || !cardDetails?.complete}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <MaterialCommunityIcons name="lock-outline" size={18} color="#fff" />
                        <Text style={styles.primaryButtonText}>
                            Pagar ${financingData?.initialPayment.toFixed(2)}
                        </Text>
                    </>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.textButton}
                onPress={() => setCurrentStep(2)}
            >
                <Text style={styles.textButtonLabel}>Volver</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header Flotante Limpio */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialCommunityIcons name="close" size={24} color="#0A2540" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Finalizar Compra</Text>
                <View style={{ width: 40 }} />
            </View>

            {renderStepIndicator()}

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {currentStep === 1 && renderSummaryStep()}
                {currentStep === 2 && renderLocationStep()}
                {currentStep === 3 && renderPaymentStep()}
                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff', // Fondo blanco puro para estilo web/limpio
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: '#f8fafc',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    // Pasos Minimalistas
    stepsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 40,
        backgroundColor: '#ffffff',
    },
    stepWrapper: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 6,
    },
    stepDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#e2e8f0',
    },
    stepDotActive: {
        backgroundColor: '#0f172a',
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    stepText: {
        fontSize: 12,
        color: '#94a3b8',
        fontWeight: '500',
    },
    stepTextActive: {
        color: '#0f172a',
        fontWeight: '600',
    },
    stepLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#f1f5f9',
        marginHorizontal: 12,
    },
    // Contenido
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
    },
    pageTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 24,
        letterSpacing: -0.5,
    },
    // Banner Financiamiento
    financingBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#f0fdf4', // Fondo verde muy claro
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#dcfce7',
    },
    financingBannerText: {
        marginLeft: 12,
        flex: 1,
    },
    financingBannerTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#15803d',
        marginBottom: 4,
    },
    financingBannerSubtitle: {
        fontSize: 13,
        color: '#166534',
        lineHeight: 18,
    },
    // Tarjeta Resumen
    summaryCard: {
        backgroundColor: '#ffffff',
        marginBottom: 32,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    summaryLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: '500',
        color: '#0f172a',
    },
    summaryLabelHighlight: {
        fontSize: 14,
        color: '#0f172a',
        fontWeight: '600',
    },
    summaryValueHighlight: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0f172a',
    },
    summaryLabelFinanced: {
        fontSize: 14,
        color: '#10b981',
    },
    summaryValueFinanced: {
        fontSize: 14,
        fontWeight: '600',
        color: '#10b981',
    },
    divider: {
        height: 1,
        backgroundColor: '#e2e8f0',
        marginVertical: 16,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
    },
    totalAmount: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: -0.5,
    },
    // Botones
    primaryButton: {
        backgroundColor: '#0f172a', // Slate 900 (Negro azulado)
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },
    textButton: {
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    textButtonLabel: {
        color: '#64748b',
        fontSize: 14,
        fontWeight: '500',
    },
    // Ubicación
    locationOptionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        marginBottom: 20,
        gap: 10,
    },
    locationOptionActive: {
        backgroundColor: '#0f172a',
        borderColor: '#0f172a',
    },
    locationOptionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0f172a',
    },
    locationOptionTextActive: {
        color: '#ffffff',
    },
    mapContainer: {
        height: 200,
        backgroundColor: '#f8fafc',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        overflow: 'hidden',
    },
    mapPlaceholderContent: {
        alignItems: 'center',
    },
    mapText: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: '600',
        color: '#64748b',
    },
    mapSubText: {
        fontSize: 13,
        color: '#94a3b8',
    },
    inputGroup: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#64748b',
        marginBottom: 8,
    },
    cleanInput: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        padding: 16,
        fontSize: 15,
        color: '#0f172a',
    },
    // Pago
    compactSummary: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
        marginBottom: 32,
    },
    compactRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    compactLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    compactValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    compactSubtext: {
        fontSize: 12,
        color: '#94a3b8',
    },
    formContainer: {
        marginBottom: 32,
    },
    formTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
        marginBottom: 16,
    },
    inputWrapper: {
        marginBottom: 16,
    },
    inputLabelSmall: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
        marginBottom: 6,
        textTransform: 'uppercase',
    },
    rowInputs: {
        flexDirection: 'row',
    },
    // Estilos para Stripe CardField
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
        marginTop: 8,
    },
    testCardInfoText: {
        fontSize: 12,
        color: '#64748b',
    },
});