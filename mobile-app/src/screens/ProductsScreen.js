import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';
import { useCart } from '../context/CartContext';

export default function ProductsScreen({ route, navigation }) {
    const { provider } = route.params;
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [imageErrors, setImageErrors] = useState({});
    const { addToCart, getCartCount } = useCart();

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            // Obtener productos del proveedor
            const response = await api.get(`/productos?proveedor=${provider._id}`);
            console.log('Productos cargados:', response.data);
            setProducts(response.data);
        } catch (error) {
            console.error('Error al cargar productos:', error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleImageError = (productId) => {
        setImageErrors(prev => ({
            ...prev,
            [productId]: true
        }));
    };

    const handleAddToCart = (product) => {
        addToCart(product);
        Alert.alert(
            'Producto agregado',
            `${product.nombre} se agregó al carrito`,
            [{ text: 'OK' }]
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#10b981" />
                    <Text style={styles.loadingText}>Cargando productos...</Text>
                </View>
            </SafeAreaView>
        );
    }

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
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>{provider.nombre}</Text>
                    <Text style={styles.headerSubtitle}>{provider.tipoServicio}</Text>
                </View>
                <TouchableOpacity
                    style={styles.cartButton}
                    onPress={() => navigation.navigate('Cart')}
                >
                    <MaterialCommunityIcons name="cart-outline" size={24} color="#0A2540" />
                    {getCartCount() > 0 && (
                        <View style={styles.cartBadge}>
                            <Text style={styles.cartBadgeText}>{getCartCount()}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Filtros */}
            <View style={styles.filtersContainer}>
                <TouchableOpacity style={styles.filterButton}>
                    <MaterialCommunityIcons name="filter-variant" size={18} color="#64748b" />
                    <Text style={styles.filterButtonText}>Filtrar por:</Text>
                </TouchableOpacity>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterScroll}
                >
                    <TouchableOpacity style={[styles.filterChip, styles.filterChipActive]}>
                        <Text style={[styles.filterChipText, styles.filterChipTextActive]}>Todos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.filterChip}>
                        <Text style={styles.filterChipText}>Precio bajo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.filterChip}>
                        <Text style={styles.filterChipText}>Precio alto</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Products Grid */}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {products.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="package-variant" size={64} color="#cbd5e1" />
                        <Text style={styles.emptyTitle}>No hay productos</Text>
                        <Text style={styles.emptyText}>
                            Esta tienda aún no tiene productos disponibles
                        </Text>
                    </View>
                ) : (
                    <>
                        <Text style={styles.productsCount}>
                            Mostrando {products.length} producto{products.length !== 1 ? 's' : ''} de {provider.nombre}
                        </Text>
                        <View style={styles.productsGrid}>
                            {products.map((product) => (
                                <View key={product._id} style={styles.productCard}>
                                    {/* Product Image */}
                                    <View style={styles.productImageContainer}>
                                        {product.imagenes && product.imagenes.length > 0 && !imageErrors[product._id] ? (
                                            <Image
                                                source={{ uri: product.imagenes[0].url || product.imagenes[0] }}
                                                style={styles.productImage}
                                                onError={() => handleImageError(product._id)}
                                            />
                                        ) : (
                                            <View style={styles.placeholderImage}>
                                                <MaterialCommunityIcons
                                                    name="image-outline"
                                                    size={40}
                                                    color="#cbd5e1"
                                                />
                                            </View>
                                        )}
                                        {product.stock && product.stock > 0 && product.stock < 10 && (
                                            <View style={styles.stockBadge}>
                                                <Text style={styles.stockBadgeText}>Stock: {product.stock}</Text>
                                            </View>
                                        )}
                                        <TouchableOpacity style={styles.favoriteButton}>
                                            <MaterialCommunityIcons
                                                name="heart-outline"
                                                size={20}
                                                color="#64748b"
                                            />
                                        </TouchableOpacity>
                                    </View>

                                    {/* Product Info */}
                                    <View style={styles.productInfo}>
                                        <Text style={styles.productName} numberOfLines={2}>
                                            {product.nombre}
                                        </Text>
                                        <Text style={styles.productDescription} numberOfLines={2}>
                                            {product.descripcion || 'Sin descripción'}
                                        </Text>

                                        <View style={styles.productFooter}>
                                            <View style={styles.priceContainer}>
                                                <Text style={styles.priceLabel}>
                                                    {product.unidadMedida || 'por unidad'}
                                                </Text>
                                                <Text style={styles.price}>
                                                    ${product.precio}
                                                </Text>
                                            </View>
                                            <TouchableOpacity
                                                style={styles.addButton}
                                                onPress={() => handleAddToCart(product)}
                                            >
                                                <MaterialCommunityIcons
                                                    name="cart-plus"
                                                    size={20}
                                                    color="#ffffff"
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </>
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
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748b',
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
        borderRadius: 10,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerCenter: {
        flex: 1,
        marginHorizontal: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0A2540',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
        textTransform: 'uppercase',
    },
    cartButton: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    cartBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#ef4444',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    cartBadgeText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
    },
    filtersContainer: {
        backgroundColor: '#ffffff',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    filterButtonText: {
        fontSize: 13,
        color: '#64748b',
        marginLeft: 6,
        fontWeight: '500',
    },
    filterScroll: {
        flexDirection: 'row',
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f8fafc',
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    filterChipActive: {
        backgroundColor: '#6366F1',
        borderColor: '#0A2540',
    },
    filterChipText: {
        fontSize: 13,
        color: '#64748b',
        fontWeight: '600',
    },
    filterChipTextActive: {
        color: '#ffffff',
    },
    scrollContent: {
        padding: 16,
    },
    productsCount: {
        fontSize: 13,
        color: '#64748b',
        marginBottom: 16,
        fontWeight: '500',
    },
    productsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    productCard: {
        width: '48%',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        overflow: 'hidden',
    },
    productImageContainer: {
        width: '100%',
        height: 140,
        backgroundColor: '#f8fafc',
        position: 'relative',
    },
    productImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholderImage: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
    },
    stockBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#fef3c7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    stockBadgeText: {
        fontSize: 10,
        color: '#92400e',
        fontWeight: '700',
    },
    favoriteButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    productInfo: {
        padding: 12,
    },
    productName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0A2540',
        marginBottom: 4,
    },
    productDescription: {
        fontSize: 11,
        color: '#94a3b8',
        lineHeight: 16,
        marginBottom: 12,
    },
    productFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    priceContainer: {
        flex: 1,
    },
    priceLabel: {
        fontSize: 10,
        color: '#94a3b8',
        marginBottom: 2,
    },
    price: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0A2540',
    },
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#6366F1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0A2540',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
        paddingHorizontal: 40,
    },
});
