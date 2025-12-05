import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';

export default function AccountStatementScreen({ navigation }) {
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('todos'); // todos, compras, pagados, pendientes
    const [planes, setPlanes] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Reutilizamos el endpoint de planes de pago que ya trae toda la info
            const response = await api.get('/planes-pago/mis-planes');
            setPlanes(response.data);
        } catch (error) {
            console.error('Error al cargar estado de cuenta:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const getFilteredData = () => {
        if (activeTab === 'todos') return planes;

        if (activeTab === 'compras') {
            // Mostrar todos los planes como "compras"
            return planes;
        }

        if (activeTab === 'pagados') {
            // Planes completados
            return planes.filter(p => p.estado === 'completado');
        }

        if (activeTab === 'pendientes') {
            // Planes activos o en mora
            return planes.filter(p => p.estado === 'activo' || p.estado === 'en_mora');
        }

        return planes;
    };

    const calculateTotals = (plan) => {
        const total = plan.montoFinanciado;
        const pagado = plan.cuotas
            .filter(c => c.estado === 'pagada')
            .reduce((sum, c) => sum + c.monto, 0);
        const pendiente = total - pagado;
        return { total, pagado, pendiente };
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0A2540" />
            </View>
        );
    }

    const filteredPlanes = getFilteredData();

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#0A2540" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Estado de Cuenta</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'todos' && styles.tabActive]}
                        onPress={() => setActiveTab('todos')}
                    >
                        <Text style={[styles.tabText, activeTab === 'todos' && styles.tabTextActive]}>General</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'pendientes' && styles.tabActive]}
                        onPress={() => setActiveTab('pendientes')}
                    >
                        <Text style={[styles.tabText, activeTab === 'pendientes' && styles.tabTextActive]}>Por Pagar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'pagados' && styles.tabActive]}
                        onPress={() => setActiveTab('pagados')}
                    >
                        <Text style={[styles.tabText, activeTab === 'pagados' && styles.tabTextActive]}>Cancelados</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {filteredPlanes.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="file-document-outline" size={64} color="#cbd5e1" />
                        <Text style={styles.emptyText}>No hay movimientos para mostrar</Text>
                    </View>
                ) : (
                    filteredPlanes.map((plan) => {
                        const { total, pagado, pendiente } = calculateTotals(plan);
                        const progress = (pagado / total) * 100;

                        return (
                            <View key={plan._id} style={styles.card}>
                                <View style={styles.cardHeader}>
                                    <View>
                                        <Text style={styles.orderNumber}>Orden #{plan.orden?.numeroOrden || 'N/A'}</Text>
                                        <Text style={styles.date}>
                                            {new Date(plan.createdAt).toLocaleDateString('es-ES', {
                                                day: 'numeric', month: 'long', year: 'numeric'
                                            })}
                                        </Text>
                                    </View>
                                    <View style={[
                                        styles.statusBadge,
                                        { backgroundColor: plan.estado === 'completado' ? '#dcfce7' : '#fff7ed' }
                                    ]}>
                                        <Text style={[
                                            styles.statusText,
                                            { color: plan.estado === 'completado' ? '#166534' : '#c2410c' }
                                        ]}>
                                            {plan.estado === 'completado' ? 'PAGADO' : 'ACTIVO'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.detailsRow}>
                                    <View style={styles.detailItem}>
                                        <Text style={styles.detailLabel}>Total Compra</Text>
                                        <Text style={styles.detailValue}>${total.toFixed(2)}</Text>
                                    </View>
                                    <View style={styles.detailItem}>
                                        <Text style={styles.detailLabel}>Pagado</Text>
                                        <Text style={[styles.detailValue, { color: '#16a34a' }]}>${pagado.toFixed(2)}</Text>
                                    </View>
                                    <View style={styles.detailItem}>
                                        <Text style={styles.detailLabel}>Pendiente</Text>
                                        <Text style={[styles.detailValue, { color: pendiente > 0 ? '#ea580c' : '#64748b' }]}>
                                            ${pendiente.toFixed(2)}
                                        </Text>
                                    </View>
                                </View>

                                {/* Barra de progreso */}
                                <View style={styles.progressContainer}>
                                    <View style={styles.progressBar}>
                                        <View style={[styles.progressFill, { width: `${progress}%` }]} />
                                    </View>
                                    <Text style={styles.progressText}>{Math.round(progress)}% Pagado</Text>
                                </View>

                                {/* Lista de productos (simulada o real si viene en la orden) */}
                                <View style={styles.productsSection}>
                                    <Text style={styles.productsTitle}>Detalle de Cuotas</Text>
                                    {plan.cuotas.map((cuota) => (
                                        <View key={cuota.numeroCuota} style={styles.cuotaRow}>
                                            <View style={styles.cuotaInfo}>
                                                <MaterialCommunityIcons
                                                    name={cuota.estado === 'pagada' ? "check-circle" : "clock-outline"}
                                                    size={16}
                                                    color={cuota.estado === 'pagada' ? "#16a34a" : "#f59e0b"}
                                                />
                                                <Text style={styles.cuotaText}>Cuota {cuota.numeroCuota}</Text>
                                            </View>
                                            <Text style={[
                                                styles.cuotaAmount,
                                                { color: cuota.estado === 'pagada' ? '#16a34a' : '#0A2540' }
                                            ]}>
                                                ${cuota.monto.toFixed(2)}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        );
                    })
                )}
            </ScrollView>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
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
        backgroundColor: '#f1f5f9',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0A2540',
    },
    tabsContainer: {
        backgroundColor: '#ffffff',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    tabsScroll: {
        paddingHorizontal: 16,
        gap: 12,
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    tabActive: {
        backgroundColor: '#0A2540',
        borderColor: '#0A2540',
    },
    tabText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748b',
    },
    tabTextActive: {
        color: '#ffffff',
    },
    content: {
        padding: 16,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        marginTop: 16,
        color: '#94a3b8',
        fontSize: 16,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    orderNumber: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2540',
    },
    date: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
        marginVertical: 12,
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    detailItem: {
        alignItems: 'center',
    },
    detailLabel: {
        fontSize: 11,
        color: '#94a3b8',
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0A2540',
    },
    progressContainer: {
        marginBottom: 16,
    },
    progressBar: {
        height: 6,
        backgroundColor: '#f1f5f9',
        borderRadius: 3,
        marginBottom: 6,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#10b981',
        borderRadius: 3,
    },
    progressText: {
        fontSize: 11,
        color: '#64748b',
        textAlign: 'right',
    },
    productsSection: {
        backgroundColor: '#f8fafc',
        padding: 12,
        borderRadius: 8,
    },
    productsTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748b',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    cuotaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    cuotaInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    cuotaText: {
        fontSize: 13,
        color: '#475569',
    },
    cuotaAmount: {
        fontSize: 13,
        fontWeight: '600',
    },
});
