import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
    const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();

    const handleIncrement = (item) => {
        updateQuantity(item._id, item.quantity + 1);
    };

    const handleDecrement = (item) => {
        if (item.quantity > 1) {
            updateQuantity(item._id, item.quantity - 1);
        } else {
            handleRemove(item);
        }
    };

    const handleRemove = (item) => {
        Alert.alert(
            'Eliminar producto',
            `¿Deseas eliminar ${item.nombre} del carrito?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => removeFromCart(item._id)
                },
            ]
        );
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            Alert.alert('Carrito vacío', 'Agrega productos al carrito para continuar');
            return;
        }
        navigation.navigate('Checkout');
    };

    const handleClearCart = () => {
        Alert.alert(
            'Vaciar carrito',
            '¿Estás seguro de vaciar todo el carrito?',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Vaciar', style: 'destructive', onPress: clearCart },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header Moderno */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.headerButton}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#0A2540" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Tu Carrito</Text>
                {cartItems.length > 0 ? (
                    <TouchableOpacity style={styles.headerButton} onPress={handleClearCart}>
                        <MaterialCommunityIcons name="trash-can-outline" size={22} color="#ef4444" />
                    </TouchableOpacity>
                ) : (
                    <View style={{ width: 40 }} />
                )}
            </View>

            {cartItems.length === 0 ? (
                /* Empty State Premium */
                <View style={styles.emptyContainer}>
                    <View style={styles.emptyIconContainer}>
                        <MaterialCommunityIcons name="cart-off" size={48} color="#94a3b8" />
                    </View>
                    <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
                    <Text style={styles.emptyText}>
                        Parece que aún no has agregado productos. Explora nuestras tiendas aliadas.
                    </Text>
                    <TouchableOpacity
                        style={styles.emptyButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.emptyButtonText}>Ir a Tiendas</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Resumen de items (Badge) */}
                        <View style={styles.itemsCountBadge}>
                            <MaterialCommunityIcons name="shopping-outline" size={14} color="#64748b" />
                            <Text style={styles.itemsCountText}>
                                {cartItems.length} {cartItems.length === 1 ? 'producto' : 'productos'} agregados
                            </Text>
                        </View>

                        {cartItems.map((item) => (
                            <View key={item._id} style={styles.card}>
                                <View style={styles.cardInner}>
                                    {/* Imagen Producto */}
                                    <View style={styles.imageContainer}>
                                        {item.imagenes && item.imagenes.length > 0 ? (
                                            <Image
                                                source={{ uri: item.imagenes[0] }}
                                                style={styles.image}
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <MaterialCommunityIcons name="image-off-outline" size={24} color="#cbd5e1" />
                                        )}
                                    </View>

                                    {/* Detalles Producto */}
                                    <View style={styles.detailsContainer}>
                                        <View style={styles.detailsHeader}>
                                            <Text style={styles.productName} numberOfLines={2}>
                                                {item.nombre}
                                            </Text>
                                            <TouchableOpacity
                                                onPress={() => handleRemove(item)}
                                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            >
                                                <MaterialCommunityIcons name="close" size={18} color="#94a3b8" />
                                            </TouchableOpacity>
                                        </View>

                                        <Text style={styles.productPrice}>
                                            ${item.precio.toFixed(2)} <Text style={styles.unitText}>/ {item.unidadMedida || 'u'}</Text>
                                        </Text>

                                        {/* Controles y Subtotal */}
                                        <View style={styles.controlsFooter}>
                                            {/* Stepper de Cantidad */}
                                            <View style={styles.quantityControl}>
                                                <TouchableOpacity
                                                    style={styles.stepperBtn}
                                                    onPress={() => handleDecrement(item)}
                                                >
                                                    <MaterialCommunityIcons name="minus" size={16} color="#0A2540" />
                                                </TouchableOpacity>

                                                <Text style={styles.quantityText}>{item.quantity}</Text>

                                                <TouchableOpacity
                                                    style={styles.stepperBtn}
                                                    onPress={() => handleIncrement(item)}
                                                >
                                                    <MaterialCommunityIcons name="plus" size={16} color="#0A2540" />
                                                </TouchableOpacity>
                                            </View>

                                            <Text style={styles.subtotalText}>
                                                ${(item.precio * item.quantity).toFixed(2)}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))}

                        <View style={{ height: 20 }} />
                    </ScrollView>

                    {/* Footer de Pago */}
                    <View style={styles.footer}>
                        <View style={styles.footerRow}>
                            <Text style={styles.footerLabel}>Subtotal</Text>
                            <Text style={styles.footerValue}>${getCartTotal().toFixed(2)}</Text>
                        </View>

                        <View style={[styles.footerRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Total a Pagar</Text>
                            <Text style={styles.totalValue}>${getCartTotal().toFixed(2)}</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.checkoutButton}
                            onPress={handleCheckout}
                        >
                            <View style={styles.checkoutContent}>
                                <Text style={styles.checkoutText}>Proceder al Pago</Text>
                                <MaterialCommunityIcons name="arrow-right" size={20} color="#ffffff" />
                            </View>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc', // Slate-50 background
    },
    // Header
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
    headerButton: {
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
    // Empty State
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        backgroundColor: '#f1f5f9',
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0A2540',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 20,
    },
    emptyButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        backgroundColor: '#6366F1',
        borderRadius: 10,
    },
    emptyButtonText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
    // List Content
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
    },
    itemsCountBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        marginBottom: 16,
    },
    itemsCountText: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: '600',
        marginLeft: 4,
    },
    // Card Styles
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    cardInner: {
        flexDirection: 'row',
        padding: 12,
    },
    imageContainer: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    detailsContainer: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'space-between',
    },
    detailsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    productName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0A2540',
        flex: 1,
        marginRight: 8,
        lineHeight: 20,
    },
    productPrice: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 2,
    },
    unitText: {
        fontSize: 11,
        color: '#94a3b8',
    },
    controlsFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    // Quantity Stepper
    quantityControl: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        padding: 2,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    stepperBtn: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
        elevation: 1,
    },
    quantityText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#0A2540',
        width: 24,
        textAlign: 'center',
    },
    subtotalText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0A2540',
    },
    // Footer
    footer: {
        backgroundColor: '#ffffff',
        padding: 20,
        paddingBottom: 30, // Extra padding for SafeArea
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 10,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    totalRow: {
        marginTop: 6,
        marginBottom: 20,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    footerLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    footerValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0A2540',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0A2540',
    },
    totalValue: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0A2540',
    },
    checkoutButton: {
        backgroundColor: '#6366F1', // Primary Dark Slate
        borderRadius: 12,
        paddingVertical: 16,
        shadowColor: '#0A2540',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    checkoutContent: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    checkoutText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ffffff',
    },
});