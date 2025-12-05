import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    ActivityIndicator,
    ScrollView,
    SafeAreaView,
    RefreshControl
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import api from '../services/api';

export default function OrdersScreen({ navigation }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setError(null);
            console.log('📦 Iniciando carga de órdenes...');

            const response = await api.get('/ordenes/mis-ordenes');
            console.log('📦 Respuesta completa del servidor:', JSON.stringify(response.data, null, 2));

            const ordenesData = response.data.data || response.data || [];
            console.log('📦 Órdenes extraídas:', ordenesData.length);

            setOrders(ordenesData);
        } catch (error) {
            console.error('❌ Error al cargar órdenes:', error);
            setError(error.response?.data?.message || error.message || 'Error al cargar órdenes');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const handleOpenTracking = (order) => {
        setSelectedOrder(order);
        setModalVisible(true);
    };

    const getStatusInfo = (status) => {
        const statusMap = {
            'pendiente': { label: 'Procesando', icon: 'clock-outline', color: '#f59e0b', bg: '#fef3c7' },
            'procesando': { label: 'Procesando', icon: 'cube-outline', color: '#3b82f6', bg: '#dbeafe' },
            'enviado': { label: 'Enviado', icon: 'bicycle', color: '#8b5cf6', bg: '#ede9fe' },
            'entregado': { label: 'Entregado', icon: 'checkmark-circle', color: '#10b981', bg: '#d1fae5' },
            'cancelado': { label: 'Cancelado', icon: 'close-circle', color: '#ef4444', bg: '#fee2e2' }
        };
        return statusMap[status?.toLowerCase()] || statusMap['procesando'];
    };

    const renderOrderItem = ({ item }) => {
        const statusInfo = getStatusInfo(item.estadoEnvio);

        return (
            <View style={styles.orderCard}>
                <View style={styles.orderHeader}>
                    <View style={styles.orderHeaderLeft}>
                        <View style={styles.orderIconContainer}>
                            <MaterialCommunityIcons name="package-variant" size={18} color="#0A2540" />
                        </View>
                        <View>
                            <Text style={styles.orderNumber}>#{item.numeroOrden}</Text>
                            <Text style={styles.orderDate}>
                                {new Date(item.createdAt).toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                })}
                            </Text>
                        </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
                        <MaterialCommunityIcons name={statusInfo.icon} size={14} color={statusInfo.color} />
                        <Text style={[styles.statusText, { color: statusInfo.color }]}>
                            {statusInfo.label}
                        </Text>
                    </View>
                </View>

                <View style={styles.orderBody}>
                    <View style={styles.orderRow}>
                        <Text style={styles.orderLabel}>Total</Text>
                        <Text style={styles.orderValue}>${item.total.toFixed(2)}</Text>
                    </View>
                    <View style={styles.orderRow}>
                        <Text style={styles.orderLabel}>Estado de Pago</Text>
                        <Text style={[styles.paymentStatus, {
                            color: item.estadoPago === 'Completado' ? '#10b981' : '#f59e0b'
                        }]}>
                            {item.estadoPago}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.trackButton}
                    onPress={() => handleOpenTracking(item)}
                >
                    <MaterialCommunityIcons name="map-marker-path" size={18} color="#fff" />
                    <Text style={styles.trackButtonText}>Ver Seguimiento</Text>
                </TouchableOpacity>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0A2540" />
                <Text style={styles.loadingText}>Cargando pedidos...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <View style={styles.headerIconContainer}>
                        <MaterialCommunityIcons name="clipboard-list-outline" size={20} color="#ffffff" />
                    </View>
                    <Text style={styles.title}>Mis Pedidos</Text>
                </View>
            </View>

            {/* Orders List */}
            <FlatList
                data={orders}
                renderItem={renderOrderItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#0A2540"
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        {error ? (
                            <>
                                <MaterialCommunityIcons name="alert-circle-outline" size={80} color="#ef4444" />
                                <Text style={styles.emptyTitle}>Error al cargar pedidos</Text>
                                <Text style={styles.emptySubtext}>{error}</Text>
                                <TouchableOpacity
                                    style={styles.retryButton}
                                    onPress={fetchOrders}
                                >
                                    <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
                                    <Text style={styles.retryButtonText}>Reintentar</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <MaterialCommunityIcons name="package-variant-closed" size={80} color="#cbd5e1" />
                                <Text style={styles.emptyTitle}>No tienes pedidos aún</Text>
                                <Text style={styles.emptySubtext}>Tus compras aparecerán aquí</Text>
                                <TouchableOpacity
                                    style={styles.shopButton}
                                    onPress={() => navigation.navigate('Providers')}
                                >
                                    <Text style={styles.shopButtonText}>Ir a Comprar</Text>
                                    <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                }
            />

            {/* Tracking Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <View style={styles.modalHeaderLeft}>
                                <MaterialCommunityIcons name="map-marker-path" size={24} color="#0A2540" />
                                <Text style={styles.modalTitle}>Seguimiento</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => setModalVisible(false)}
                            >
                                <MaterialCommunityIcons name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                            {selectedOrder && (
                                <>
                                    {/* Order Info Card */}
                                    <View style={styles.trackingInfoCard}>
                                        <View style={styles.trackingRow}>
                                            <Text style={styles.trackingLabel}>Pedido</Text>
                                            <Text style={styles.trackingValue}>#{selectedOrder.numeroOrden}</Text>
                                        </View>
                                        <View style={styles.trackingRow}>
                                            <Text style={styles.trackingLabel}>Estado</Text>
                                            <View style={[styles.statusBadge, {
                                                backgroundColor: getStatusInfo(selectedOrder.estadoEnvio).bg
                                            }]}>
                                                <MaterialCommunityIcons
                                                    name={getStatusInfo(selectedOrder.estadoEnvio).icon}
                                                    size={14}
                                                    color={getStatusInfo(selectedOrder.estadoEnvio).color}
                                                />
                                                <Text style={[styles.statusText, {
                                                    color: getStatusInfo(selectedOrder.estadoEnvio).color
                                                }]}>
                                                    {getStatusInfo(selectedOrder.estadoEnvio).label}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={styles.lastUpdate}>
                                            Última actualización: {new Date(selectedOrder.updatedAt || selectedOrder.createdAt).toLocaleString('es-ES')}
                                        </Text>
                                    </View>

                                    {/* Timeline */}
                                    <Text style={styles.sectionTitle}>Estado del Pedido</Text>
                                    <View style={styles.timeline}>
                                        <TimelineStep
                                            icon="check-circle"
                                            title="Pedido Recibido"
                                            desc="Tu pedido ha sido confirmado"
                                            active={true}
                                            completed={true}
                                        />
                                        <TimelineStep
                                            icon="package-variant"
                                            title="Procesando"
                                            desc="Preparando tu pedido"
                                            active={['procesando', 'enviado', 'entregado'].includes(selectedOrder.estadoEnvio?.toLowerCase())}
                                            completed={['enviado', 'entregado'].includes(selectedOrder.estadoEnvio?.toLowerCase())}
                                        />
                                        <TimelineStep
                                            icon="truck-delivery"
                                            title="En Camino"
                                            desc="Tu pedido está siendo entregado"
                                            active={['enviado', 'entregado'].includes(selectedOrder.estadoEnvio?.toLowerCase())}
                                            completed={selectedOrder.estadoEnvio?.toLowerCase() === 'entregado'}
                                            isLast={true}
                                        />
                                    </View>

                                    {/* Delivery Info */}
                                    <Text style={styles.sectionTitle}>Información de Entrega</Text>
                                    <View style={styles.deliveryCard}>
                                        <View style={styles.deliveryIconContainer}>
                                            <MaterialCommunityIcons name="map-marker" size={32} color="#2C2C2C" />
                                        </View>
                                        <View style={styles.deliveryInfo}>
                                            <Text style={styles.deliveryTitle}>Dirección de Entrega</Text>
                                            <Text style={styles.deliveryAddress}>
                                                {selectedOrder.direccionEnvio?.direccion || 'No especificada'}
                                            </Text>
                                            <View style={styles.deliveryStats}>
                                                <View style={styles.statItem}>
                                                    <MaterialCommunityIcons name="map-marker-distance" size={18} color="#64748b" />
                                                    <Text style={styles.statText}>~2.5 km</Text>
                                                </View>
                                                <View style={styles.statItem}>
                                                    <MaterialCommunityIcons name="clock-outline" size={18} color="#64748b" />
                                                    <Text style={styles.statText}>15-20 min</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                </>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

// Timeline Step Component
const TimelineStep = ({ icon, title, desc, active, completed, isLast }) => (
    <View style={styles.timelineStep}>
        <View style={styles.timelineIconContainer}>
            <View style={[
                styles.timelineIcon,
                { backgroundColor: completed ? '#10b981' : active ? '#0A2540' : '#e2e8f0' }
            ]}>
                <MaterialCommunityIcons
                    name={icon}
                    size={20}
                    color={completed || active ? '#fff' : '#94a3b8'}
                />
            </View>
            {!isLast && (
                <View style={[
                    styles.timelineLine,
                    { backgroundColor: completed ? '#10b981' : '#e2e8f0' }
                ]} />
            )}
        </View>
        <View style={styles.timelineContent}>
            <Text style={[
                styles.timelineTitle,
                { color: active ? '#0A2540' : '#94a3b8' }
            ]}>
                {title}
            </Text>
            <Text style={styles.timelineDesc}>{desc}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 8,
    },
    header: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerIconContainer: {
        width: 32,
        height: 32,
        backgroundColor: '#2C2C2C',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0A2540',
    },
    listContent: {
        padding: 16,
    },
    orderCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    orderHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    orderIconContainer: {
        width: 36,
        height: 36,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    orderNumber: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2540',
    },
    orderDate: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    orderBody: {
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        paddingTop: 12,
        gap: 8,
        marginBottom: 12,
    },
    orderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    orderValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2540',
    },
    paymentStatus: {
        fontSize: 14,
        fontWeight: '600',
    },
    trackButton: {
        backgroundColor: '#2C2C2C',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 6,
    },
    trackButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 80,
        gap: 12,
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0A2540',
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#94a3b8',
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#ef4444',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 10,
    },
    retryButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    shopButton: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#2C2C2C',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 10,
    },
    shopButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(10, 37, 64, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '90%',
        paddingTop: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    modalHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0A2540',
    },
    closeButton: {
        padding: 4,
    },
    modalBody: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    trackingInfoCard: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    trackingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    trackingLabel: {
        fontSize: 14,
        color: '#64748b',
        fontWeight: '500',
    },
    trackingValue: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0A2540',
    },
    lastUpdate: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 4,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2540',
        marginBottom: 16,
    },
    timeline: {
        marginBottom: 24,
    },
    timelineStep: {
        flexDirection: 'row',
        marginBottom: 0,
    },
    timelineIconContainer: {
        alignItems: 'center',
        marginRight: 16,
        width: 40,
    },
    timelineIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    timelineLine: {
        width: 2,
        flex: 1,
        minHeight: 40,
        marginVertical: 4,
    },
    timelineContent: {
        flex: 1,
        paddingBottom: 24,
    },
    timelineTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    timelineDesc: {
        fontSize: 13,
        color: '#94a3b8',
        lineHeight: 18,
    },
    deliveryCard: {
        backgroundColor: '#f8fafc',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        marginBottom: 24,
        flexDirection: 'row',
        gap: 12,
    },
    deliveryIconContainer: {
        width: 48,
        height: 48,
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deliveryInfo: {
        flex: 1,
    },
    deliveryTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0A2540',
        marginBottom: 4,
    },
    deliveryAddress: {
        fontSize: 13,
        color: '#64748b',
        marginBottom: 12,
        lineHeight: 18,
    },
    deliveryStats: {
        flexDirection: 'row',
        gap: 16,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: '500',
    },
});
