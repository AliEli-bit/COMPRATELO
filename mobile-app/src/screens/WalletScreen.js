import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    SafeAreaView,
    RefreshControl,
    Modal,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import api from '../services/api';
import authService from '../services/authService';

export default function WalletScreen({ navigation }) {
    const [wallet, setWallet] = useState(null);
    const [planesPago, setPlanesPago] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [paymentModalVisible, setPaymentModalVisible] = useState(false);
    const [selectedCuota, setSelectedCuota] = useState(null);
    const [selectedPlanId, setSelectedPlanId] = useState(null);
    const [processingPayment, setProcessingPayment] = useState(false);
    const [cardDetails, setCardDetails] = useState(null);
    const [userName, setUserName] = useState('');

    // Animación para la barra de progreso
    const [progressAnim] = useState(new Animated.Value(0));

    const { confirmPayment } = useStripe();

    useEffect(() => {
        loadWalletData();
    }, []);

    // Efecto de animación para la barra de progreso
    useEffect(() => {
        if (wallet) {
            const porcentaje = (wallet.saldoUtilizado / wallet.limiteCredito);
            Animated.timing(progressAnim, {
                toValue: porcentaje,
                duration: 1000,
                useNativeDriver: false,
            }).start();
        }
    }, [wallet]);

    const loadWalletData = async () => {
        try {
            let user = await authService.getCurrentUser();

            if (!user) {
                try {
                    const response = await api.get('/usuarios/perfil');
                    user = response.data;
                    if (user) await AsyncStorage.setItem('user', JSON.stringify(user));
                } catch (error) {
                    console.warn('No se pudo obtener perfil de API:', error);
                }
            }

            if (user) {
                const displayName = user.nombre || user.email || 'Usuario CrediLink';
                setUserName(displayName);
            }

            try {
                const [walletResponse, planesResponse] = await Promise.all([
                    api.get('/wallet/mi-wallet'),
                    api.get('/planes-pago/mis-planes')
                ]);
                setWallet(walletResponse.data);
                setPlanesPago(planesResponse.data);
            } catch (apiError) {
                console.warn('API no disponible, usando datos de prueba para diseño');
                setWallet({
                    saldoDisponible: 850.00,
                    saldoUtilizado: 150.00,
                    limiteCredito: 1000.00,
                    estado: 'activo'
                });
                setPlanesPago([
                    {
                        _id: '1',
                        estado: 'activo',
                        orden: { numeroOrden: 'ORD-2023-001' },
                        numeroCuotas: 3,
                        montoFinanciado: 150.00,
                        cuotas: [
                            { numeroCuota: 1, monto: 50.00, fechaVencimiento: '2023-11-15', estado: 'pagada' },
                            { numeroCuota: 2, monto: 50.00, fechaVencimiento: '2023-12-15', estado: 'pendiente' },
                            { numeroCuota: 3, monto: 50.00, fechaVencimiento: '2024-01-15', estado: 'pendiente' }
                        ]
                    }
                ]);
            }
        } catch (error) {
            console.error('Error general:', error);
            setWallet(null);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadWalletData();
    };

    const handleLogout = () => {
        navigation.navigate('Providers');
    };

    const handlePayCuota = (cuota, planId) => {
        setSelectedCuota(cuota);
        setSelectedPlanId(planId);
        setPaymentModalVisible(true);
    };

    const handlePayment = async () => {
        if (!cardDetails?.complete) {
            Alert.alert('Error', 'Por favor completa los datos de la tarjeta');
            return;
        }

        setProcessingPayment(true);

        try {
            const { data } = await api.post('/stripe/create-payment-intent', {
                planId: selectedPlanId,
                numeroCuota: selectedCuota.numeroCuota
            });

            const { error: stripeError } = await confirmPayment(data.clientSecret, {
                paymentMethodType: 'Card',
            });

            if (stripeError) {
                Alert.alert('Error en el pago', stripeError.message);
                setProcessingPayment(false);
                return;
            }

            await api.post('/stripe/confirm-payment', {
                paymentIntentId: data.paymentIntentId,
                planId: selectedPlanId,
                numeroCuota: selectedCuota.numeroCuota
            });

            setPaymentModalVisible(false);
            setSelectedCuota(null);
            setSelectedPlanId(null);
            setCardDetails(null);

            Alert.alert(
                '¡Pago Exitoso!',
                `La cuota #${selectedCuota.numeroCuota} ha sido pagada correctamente.`,
                [{ text: 'OK', onPress: () => loadWalletData() }]
            );

        } catch (error) {
            console.error('Error al procesar pago:', error);
            Alert.alert(
                'Error',
                error.response?.data?.message || 'Error al procesar el pago. Por favor intenta de nuevo.'
            );
        } finally {
            setProcessingPayment(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0f172a" />
            </View>
        );
    }

    if (!wallet) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={styles.emptyContainer}>
                    <MaterialCommunityIcons name="credit-card-off-outline" size={64} color="#94a3b8" style={{ marginBottom: 16 }} />
                    <Text style={styles.emptyTitle}>No tienes una Wallet activa</Text>
                    <Text style={styles.emptyText}>Solicita un crédito para activar tu Wallet.</Text>
                    <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
                        <Text style={styles.buttonText}>Volver a Tiendas</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const porcentajeUso = (wallet.saldoUtilizado / wallet.limiteCredito) * 100;
    const planesActivos = planesPago.filter(p => p.estado === 'activo');

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <View style={styles.headerIconContainer}>
                        <MaterialCommunityIcons name="wallet-outline" size={20} color="#ffffff" />
                    </View>
                    <Text style={styles.headerTitle}>Mi Wallet</Text>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Providers')}
                        style={styles.storesButton}
                    >
                        <MaterialCommunityIcons name="store-outline" size={22} color="#64748b" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>Salir</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0f172a" />}
            >
                {/* Status Badge */}
                <View style={styles.statusContainer}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Cuenta Activa</Text>
                </View>

                {/* Tarjeta de Crédito Virtual */}
                <View style={styles.creditCard}>
                    <View style={styles.cardHeader}>
                        <MaterialCommunityIcons name="contactless-payment" size={32} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.cardBrand}>CrediLink</Text>
                    </View>

                    <View style={styles.cardBalance}>
                        <Text style={styles.balanceLabel}>Saldo Disponible</Text>
                        <Text style={styles.balanceAmount}>
                            ${wallet.saldoDisponible.toFixed(2)}
                        </Text>
                    </View>

                    <View style={styles.cardFooter}>
                        <View>
                            <Text style={styles.cardLabel}>Titular</Text>
                            <Text style={styles.cardValue}>{(userName || 'Usuario CrediLink').toUpperCase()}</Text>
                        </View>
                        <View style={styles.cardLimitContainer}>
                            <Text style={styles.cardLabel}>Límite Total</Text>
                            <Text style={styles.cardValue}>${wallet.limiteCredito.toFixed(2)}</Text>
                        </View>
                    </View>
                    <View style={styles.cardDecorationCircle} />
                </View>

                {/* Estadísticas */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <View style={styles.statHeader}>
                            <View style={[styles.statIconContainer, { backgroundColor: '#eff6ff' }]}>
                                <MaterialCommunityIcons name="cash-minus" size={20} color="#3b82f6" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.statLabel}>Utilizado</Text>
                                <Text style={styles.statValue}>
                                    ${wallet.saldoUtilizado.toFixed(2)}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.progressBar}>
                            <Animated.View style={[styles.progressFill, { width: progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), backgroundColor: '#3b82f6' }]} />
                        </View>
                    </View>

                    <View style={styles.statCard}>
                        <View style={styles.statHeader}>
                            <View style={[styles.statIconContainer, { backgroundColor: '#f0fdf4' }]}>
                                <MaterialCommunityIcons name="calendar-clock" size={20} color="#16a34a" />
                            </View>
                            <View>
                                <Text style={styles.statLabel}>Próximo Corte</Text>
                                <Text style={styles.statValue}>30 Nov</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Planes de Pago */}
                {planesActivos.length > 0 && (
                    <View style={styles.planesSection}>
                        <View style={styles.planesSectionHeader}>
                            <Text style={styles.planesSectionTitle}>Planes Activos</Text>
                        </View>

                        {planesActivos.map((plan) => (
                            <View key={plan._id} style={styles.planCard}>
                                <View style={styles.planHeader}>
                                    <View>
                                        <Text style={styles.planTitle}>Pedido #{plan.orden?.numeroOrden || 'N/A'}</Text>
                                        <Text style={styles.planSubtitle}>{plan.numeroCuotas} cuotas en total</Text>
                                    </View>
                                    <Text style={styles.planAmount}>${plan.montoFinanciado.toFixed(2)}</Text>
                                </View>

                                <View style={styles.cuotasSection}>
                                    {plan.cuotas.map((cuota) => {
                                        const isPending = cuota.estado === 'pendiente';
                                        return (
                                            <View key={cuota.numeroCuota} style={[styles.cuotaItem, isPending && styles.cuotaItemActive]}>
                                                <View style={styles.cuotaLeft}>
                                                    <View style={[styles.cuotaIconBox, { backgroundColor: isPending ? '#fff7ed' : '#f0fdf4' }]}>
                                                        <MaterialCommunityIcons
                                                            name={isPending ? "clock-outline" : "check-circle"}
                                                            size={18}
                                                            color={isPending ? "#f59e0b" : "#16a34a"}
                                                        />
                                                    </View>
                                                    <View>
                                                        <Text style={styles.cuotaMonto}>Cuota {cuota.numeroCuota} - ${cuota.monto.toFixed(2)}</Text>
                                                        <Text style={styles.cuotaFecha}>
                                                            {new Date(cuota.fechaVencimiento).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                                                        </Text>
                                                    </View>
                                                </View>

                                                {isPending && (
                                                    <TouchableOpacity
                                                        style={styles.pagarButton}
                                                        onPress={() => handlePayCuota(cuota, plan._id)}
                                                    >
                                                        <Text style={styles.pagarButtonText}>Pagar</Text>
                                                    </TouchableOpacity>
                                                )}
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>
                        ))}
                    </View>
                )}
                <View style={{ height: 20 }} />
            </ScrollView>

            {/* Botón Flotante de Chat */}
            <TouchableOpacity
                style={styles.chatFab}
                onPress={() => navigation.navigate('Chat')}
            >
                <MaterialCommunityIcons name="robot" size={28} color="#ffffff" />
            </TouchableOpacity>

            {/* Modal de Pago Rediseñado */}
            <Modal
                visible={paymentModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => {
                    if (!processingPayment) setPaymentModalVisible(false);
                }}
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={{ flex: 1, justifyContent: 'flex-end' }}
                    >
                        <TouchableOpacity
                            style={{ flex: 1 }}
                            activeOpacity={1}
                            onPress={() => {
                                if (!processingPayment) setPaymentModalVisible(false);
                            }}
                        />
                        <View style={styles.modalContent}>
                            <View style={styles.modalDragHandle} />

                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Confirmar Pago</Text>
                                <TouchableOpacity
                                    onPress={() => !processingPayment && setPaymentModalVisible(false)}
                                    style={styles.closeModalButton}
                                >
                                    <MaterialCommunityIcons name="close" size={24} color="#64748b" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                                {selectedCuota && (
                                    <>
                                        {/* Tarjeta de Resumen Limpia */}
                                        <View style={styles.paymentSummaryCard}>
                                            <Text style={styles.paymentLabel}>Estás pagando</Text>
                                            <Text style={styles.paymentAmountHuge}>
                                                ${selectedCuota.monto.toFixed(2)}
                                            </Text>
                                            <View style={styles.paymentDetailBadge}>
                                                <Text style={styles.paymentDetailText}>
                                                    Cuota {selectedCuota.numeroCuota} • Vence {new Date(selectedCuota.fechaVencimiento).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Formulario de Tarjeta */}
                                        <View style={styles.cardFormContainer}>
                                            <Text style={styles.inputLabel}>Datos de la Tarjeta</Text>
                                            <CardField
                                                postalCodeEnabled={false}
                                                placeholders={{ number: '4242 4242 4242 4242', expiration: 'MM/AA', cvc: 'CVC' }}
                                                cardStyle={{
                                                    backgroundColor: '#FFFFFF',
                                                    textColor: '#0f172a',
                                                    borderWidth: 1,
                                                    borderColor: '#e2e8f0',
                                                    borderRadius: 12,
                                                    fontSize: 16,
                                                }}
                                                style={{ width: '100%', height: 50 }}
                                                onCardChange={(details) => setCardDetails(details)}
                                            />

                                            {/* Mensaje de Seguridad */}
                                            <View style={styles.secureBadge}>
                                                <MaterialCommunityIcons name="lock" size={14} color="#64748b" />
                                                <Text style={styles.secureText}>Pagos encriptados y seguros</Text>
                                            </View>
                                        </View>
                                    </>
                                )}
                            </ScrollView>

                            <View style={styles.modalFooter}>
                                <TouchableOpacity
                                    style={[
                                        styles.payActionButton,
                                        (processingPayment || !cardDetails?.complete) && styles.payActionButtonDisabled
                                    ]}
                                    onPress={handlePayment}
                                    disabled={processingPayment || !cardDetails?.complete}
                                >
                                    {processingPayment ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <>
                                            <Text style={styles.payActionButtonText}>Pagar Ahora</Text>
                                            <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#64748b',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerIconContainer: {
        width: 32,
        height: 32,
        backgroundColor: '#0f172a',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    headerRight: {
        flexDirection: 'row',
        gap: 12,
    },
    storesButton: {
        padding: 4,
    },
    logoutButton: {
        paddingVertical: 6,
        paddingHorizontal: 8,
    },
    logoutText: {
        color: '#64748b',
        fontWeight: '600',
    },
    scrollContent: {
        padding: 16,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#dcfce7',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        marginBottom: 20,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#15803d',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#15803d',
    },
    creditCard: {
        backgroundColor: '#0f172a',
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
        position: 'relative',
        overflow: 'hidden',
    },
    cardDecorationCircle: {
        position: 'absolute',
        top: -50,
        right: -50,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 28,
    },
    cardBrand: {
        fontSize: 16,
        fontWeight: '800',
        color: '#ffffff',
        letterSpacing: 1,
    },
    cardBalance: {
        marginBottom: 28,
    },
    balanceLabel: {
        fontSize: 12,
        color: '#94a3b8',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    balanceAmount: {
        fontSize: 32,
        fontWeight: '700',
        color: '#ffffff',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    cardLabel: {
        fontSize: 10,
        color: '#94a3b8',
        marginBottom: 2,
        textTransform: 'uppercase',
    },
    cardValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#ffffff',
    },
    cardLimitContainer: {
        alignItems: 'flex-end',
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    statCard: {
        width: '48%',
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 16,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    statIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    statLabel: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 2,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
    },
    progressBar: {
        width: '100%',
        height: 6,
        backgroundColor: '#f1f5f9',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    planesSection: {
        marginBottom: 20,
    },
    planesSectionHeader: {
        marginBottom: 16,
    },
    planesSectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    planCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    planTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0f172a',
    },
    planSubtitle: {
        fontSize: 12,
        color: '#64748b',
    },
    planAmount: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    cuotasSection: {
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        paddingTop: 16,
    },
    cuotaItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderRadius: 8,
    },
    cuotaItemActive: {
        backgroundColor: '#f8fafc',
        paddingHorizontal: 8,
        marginHorizontal: -8,
    },
    cuotaLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cuotaIconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cuotaMonto: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
    },
    cuotaFecha: {
        fontSize: 11,
        color: '#94a3b8',
    },
    pagarButton: {
        backgroundColor: '#0f172a',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    pagarButtonText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '600',
    },
    button: {
        backgroundColor: '#0f172a',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 10,
        marginTop: 16,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    // Nuevos Estilos del Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)', // Fondo oscuro elegante
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '85%',
        paddingBottom: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    modalDragHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#e2e8f0',
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 12,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    closeModalButton: {
        padding: 4,
    },
    modalBody: {
        padding: 24,
    },
    paymentSummaryCard: {
        alignItems: 'center',
        marginBottom: 32,
    },
    paymentLabel: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 8,
    },
    paymentAmountHuge: {
        fontSize: 40,
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: -1,
        marginBottom: 12,
    },
    paymentDetailBadge: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    paymentDetailText: {
        fontSize: 13,
        color: '#64748b',
        fontWeight: '500',
    },
    cardFormContainer: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0f172a',
        marginBottom: 12,
    },
    secureBadge: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        gap: 6,
    },
    secureText: {
        fontSize: 12,
        color: '#64748b',
    },
    modalFooter: {
        paddingHorizontal: 24,
    },
    payActionButton: {
        backgroundColor: '#0f172a', // Botón principal oscuro
        paddingVertical: 18,
        borderRadius: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    payActionButtonDisabled: {
        backgroundColor: '#94a3b8',
        shadowOpacity: 0,
    },
    payActionButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
    chatFab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#0f172a',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
        zIndex: 100,
    },
});