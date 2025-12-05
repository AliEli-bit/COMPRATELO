import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    SafeAreaView,
    Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';

export default function ProvidersScreen({ navigation }) {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [imageErrors, setImageErrors] = useState({});

    useEffect(() => {
        loadProviders();
    }, []);

    const loadProviders = async () => {
        try {
            const response = await api.get('/proveedores');
            console.log('Proveedores cargados:', response.data);
            setProviders(response.data);
        } catch (error) {
            console.error('Error al cargar proveedores:', error);
            setProviders([]);
        } finally {
            setLoading(false);
        }
    };

    const handleImageError = (providerId) => {
        setImageErrors(prev => ({
            ...prev,
            [providerId]: true
        }));
    };

    const handleLogout = () => {
        Alert.alert('Cerrar Sesión', '¿Deseas salir?', [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Salir',
                style: 'destructive',
                onPress: () => navigation.navigate('Login')
            },
        ]);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1a1a1a" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    {/* Icono de Tienda estilo moderno */}
                    <View style={styles.headerIconContainer}>
                        <MaterialCommunityIcons name="store" size={20} color="#ffffff" />
                    </View>
                    <Text style={styles.headerTitle}>Tiendas </Text>
                </View>
                <View style={styles.headerRight}>
                    {/* Botón Solicitar Crédito */}
                    <TouchableOpacity
                        style={styles.creditBadge}
                        onPress={() => navigation.navigate('CreditApplication')}
                    >
                        <MaterialCommunityIcons name="credit-card-plus-outline" size={14} color="#166534" />
                        <Text style={styles.creditBadgeText}>Solicitar Crédito</Text>
                    </TouchableOpacity>

                    {/* Botón Salir */}
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>Salir</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.grid}>
                    {providers.map((provider) => (
                        <View key={provider._id} style={styles.card}>
                            {/* Área del Logo */}
                            <View style={styles.logoContainer}>
                                {provider.imagenes && provider.imagenes.length > 0 && !imageErrors[provider._id] ? (
                                    <Image
                                        source={{ uri: provider.imagenes[0].url }}
                                        style={styles.logo}
                                        resizeMode="contain"
                                        onError={() => handleImageError(provider._id)}
                                    />
                                ) : (
                                    // Placeholder vectorial limpio
                                    <MaterialCommunityIcons name="storefront-outline" size={48} color="#cbd5e1" />
                                )}
                            </View>

                            {/* Contenido de la tarjeta */}
                            <View style={styles.cardContent}>
                                <Text style={styles.providerName}>{provider.nombre}</Text>

                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>{provider.tipoServicio || 'General'}</Text>
                                </View>

                                <View style={styles.infoContainer}>
                                    {/* Fila: Dirección */}
                                    {provider.direccion && (
                                        <View style={styles.infoRow}>
                                            <MaterialCommunityIcons name="map-marker-outline" size={14} color="#94a3b8" style={styles.infoIcon} />
                                            <Text style={styles.infoText} numberOfLines={1}>
                                                {provider.direccion}
                                            </Text>
                                        </View>
                                    )}

                                    {/* Fila: Teléfono */}
                                    {provider.telefono && (
                                        <View style={styles.infoRow}>
                                            <MaterialCommunityIcons name="phone-outline" size={14} color="#94a3b8" style={styles.infoIcon} />
                                            <Text style={styles.infoText}>
                                                {provider.telefono}
                                            </Text>
                                        </View>
                                    )}
                                </View>

                                <TouchableOpacity
                                    style={styles.button}
                                    onPress={() => navigation.navigate('Products', { provider })}
                                >
                                    <Text style={styles.buttonText}>Ver Productos</Text>
                                    <MaterialCommunityIcons name="arrow-right" size={16} color="#ffffff" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView >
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
        backgroundColor: '#f8fafc',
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
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    headerIconContainer: {
        width: 32,
        height: 32,
        backgroundColor: '#0A2540',
        borderRadius: 8,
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
        width: 36,
        height: 36,
        backgroundColor: '#ffffff',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    creditBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: '#dcfce7',
        borderRadius: 8,
    },
    creditBadgeText: {
        fontSize: 11,
        color: '#166534',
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
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    card: {
        width: '48%',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    logoContainer: {
        height: 100,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    logo: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    cardContent: {
        padding: 16,
    },
    providerName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2540',
        marginBottom: 8,
        textAlign: 'center',
    },
    badge: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 8,
        marginBottom: 14,
        alignSelf: 'center',
    },
    badgeText: {
        fontSize: 10,
        color: '#64748b',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoContainer: {
        marginBottom: 16,
        width: '100%',
        gap: 8,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoIcon: {
        marginRight: 6,
    },
    infoText: {
        fontSize: 11,
        color: '#64748b',
        flex: 1,
    },
    button: {
        backgroundColor: '#0A2540',
        width: '100%',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 13,
        fontWeight: '600',
    },
});