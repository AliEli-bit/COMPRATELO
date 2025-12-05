import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    Alert,
    ScrollView,
    ActivityIndicator,
    Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import authService from '../services/authService';
import api from '../services/api';

export default function HomeScreen({ navigation }) {
    const [user, setUser] = useState(null);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUser();
        loadStores();
    }, []);

    const loadUser = async () => {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
    };

    const loadStores = async () => {
        try {
            setLoading(true);
            const response = await api.get('/proveedores');
            console.log('Proveedores cargados:', response.data);
            setStores(response.data);
        } catch (error) {
            console.error('Error loading stores:', error);
            setStores([]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert('Cerrar Sesión', '¿Deseas salir?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Salir', style: 'destructive', onPress: async () => await authService.logout() },
        ]);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    {/* Icono Tienda Moderno */}
                    <View style={styles.logoContainer}>
                        <MaterialCommunityIcons name="store" size={24} color="#ffffff" />
                    </View>
                    {/* TÍTULO CAMBIADO PARA VERIFICAR ACTUALIZACIÓN */}
                    <Text style={styles.headerTitle}>Tiendas NUEVO</Text>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity style={styles.walletButton}>
                        <MaterialCommunityIcons name="credit-card-outline" size={24} color="#64748b" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.creditButton}
                        onPress={() => navigation.navigate('CreditApplication')}
                    >
                        <MaterialCommunityIcons name="credit-card-plus-outline" size={16} color="#15803d" />
                        <Text style={styles.creditButtonText}>Solicitar Crédito</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>Salir</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#10b981" />
                    </View>
                ) : (
                    <View style={styles.storesGrid}>
                        {stores.map((store) => (
                            <View key={store._id} style={styles.storeCard}>
                                <View style={styles.storeLogoContainer}>
                                    {store.imagenes && store.imagenes.length > 0 ? (
                                        <Image
                                            source={{ uri: store.imagenes[0].url }}
                                            style={styles.storeLogo}
                                            resizeMode="contain"
                                        />
                                    ) : (
                                        <MaterialCommunityIcons name="storefront-outline" size={38} color="#94a3b8" />
                                    )}
                                </View>

                                <Text style={styles.storeName}>{store.nombre}</Text>

                                <View style={styles.categoryBadge}>
                                    <Text style={styles.categoryText}>{store.tipoServicio || 'GENERAL'}</Text>
                                </View>

                                <View style={styles.ownerInfo}>
                                    <View style={styles.infoRow}>
                                        <MaterialCommunityIcons name="account-circle-outline" size={16} color="#64748b" style={styles.infoIcon} />
                                        <Text style={styles.infoText}>{store.representante?.nombre || 'Sin contacto'}</Text>
                                    </View>
                                    <View style={styles.infoRow}>
                                        <MaterialCommunityIcons name="phone-outline" size={16} color="#64748b" style={styles.infoIcon} />
                                        <Text style={styles.infoText}>{store.telefono || 'Sin teléfono'}</Text>
                                    </View>
                                </View>

                                <Text style={styles.storeDescription}>
                                    Tienda afiliada de CrediLink. Productos disponibles con financiamiento flexible.
                                </Text>

                                <TouchableOpacity
                                    style={styles.viewProductsButton}
                                    onPress={() => navigation.navigate('Products', { provider: store })}
                                >
                                    <Text style={styles.viewProductsButtonText}>Ver productos</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    logoContainer: {
        width: 36,
        height: 36,
        backgroundColor: '#0A2540',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0A2540',
    },
    walletButton: {
        width: 40,
        height: 40,
        backgroundColor: '#ffffff',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    creditButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#dcfce7',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
    },
    creditButtonText: {
        color: '#15803d',
        fontSize: 13,
        fontWeight: '700',
    },
    logoutButton: {
        paddingVertical: 6,
        paddingHorizontal: 8,
    },
    logoutText: {
        color: '#64748b',
        fontSize: 14,
        fontWeight: '500',
    },
    scrollContent: {
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    storesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    storeCard: {
        width: '48%',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    storeLogoContainer: {
        width: 60,
        height: 60,
        backgroundColor: '#f1f5f9',
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 12,
    },
    storeLogo: {
        width: '100%',
        height: '100%',
        borderRadius: 30,
    },
    storeBrandLogo: {
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
    },
    storeBrandText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#334155',
    },
    storeName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0A2540',
        textAlign: 'center',
        marginBottom: 8,
    },
    categoryBadge: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'center',
        marginBottom: 14,
    },
    categoryText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#64748b',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    ownerInfo: {
        marginBottom: 14,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    infoIcon: {
        marginRight: 8,
    },
    infoText: {
        fontSize: 12,
        color: '#64748b',
        flex: 1,
    },
    storeDescription: {
        fontSize: 11,
        color: '#94a3b8',
        lineHeight: 16,
        textAlign: 'center',
        marginBottom: 16,
    },
    viewProductsButton: {
        backgroundColor: '#0A2540',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    viewProductsButtonText: {
        color: '#ffffff',
        fontSize: 13,
        fontWeight: '600',
    },
});