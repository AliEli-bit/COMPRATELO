import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const BottomNavbar = ({ currentScreen, navigate }) => {
    // Colores corporativos de CrediLink
    const activeColor = '#0f172a'; // Azul oscuro (Brand Color)
    const inactiveColor = '#94a3b8'; // Gris pizarra

    return (
        <View style={styles.container}>
            {/* Botón Izquierdo: Inicio */}
            <TouchableOpacity
                style={styles.tabItem}
                onPress={() => navigate('Providers')}
            >
                <Ionicons
                    name={currentScreen === 'Providers' ? "home" : "home-outline"}
                    size={24}
                    color={currentScreen === 'Providers' ? activeColor : inactiveColor}
                />
                <Text style={[
                    styles.tabLabel,
                    { color: currentScreen === 'Providers' ? activeColor : inactiveColor }
                ]}>
                    Inicio
                </Text>
            </TouchableOpacity>

            {/* Botón Izquierdo 2: Pedidos */}
            <TouchableOpacity
                style={styles.tabItem}
                onPress={() => navigate('Orders')}
            >
                <Ionicons
                    name={currentScreen === 'Orders' ? "cube" : "cube-outline"}
                    size={24}
                    color={currentScreen === 'Orders' ? activeColor : inactiveColor}
                />
                <Text style={[
                    styles.tabLabel,
                    { color: currentScreen === 'Orders' ? activeColor : inactiveColor }
                ]}>
                    Pedidos
                </Text>
            </TouchableOpacity>

            {/* Botón Central Flotante: MI BILLETERA */}
            <View style={styles.centerButtonContainer}>
                <TouchableOpacity
                    style={styles.centerButton}
                    onPress={() => navigate('Wallet')}
                >
                    {/* Icono de Tarjeta solicitado */}
                    <Ionicons name="card" size={28} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.centerLabel}>Billetera</Text>
            </View>

            {/* Botón Derecho: Movimientos / Resumen */}
            <TouchableOpacity
                style={styles.tabItem}
                onPress={() => navigate('AccountStatement')}
            >
                <Ionicons
                    name={currentScreen === 'AccountStatement' ? "receipt" : "receipt-outline"}
                    size={24}
                    color={currentScreen === 'AccountStatement' ? activeColor : inactiveColor}
                />
                <Text style={[
                    styles.tabLabel,
                    { color: currentScreen === 'AccountStatement' ? activeColor : inactiveColor }
                ]}>
                    Movim.
                </Text>
            </TouchableOpacity>

            {/* Botón Derecho 2: Chat (Opcional, para equilibrar) */}
            <TouchableOpacity
                style={styles.tabItem}
                onPress={() => navigate('Chat')}
            >
                <Ionicons
                    name={currentScreen === 'Chat' ? "chatbubble" : "chatbubble-outline"}
                    size={24}
                    color={currentScreen === 'Chat' ? activeColor : inactiveColor}
                />
                <Text style={[
                    styles.tabLabel,
                    { color: currentScreen === 'Chat' ? activeColor : inactiveColor }
                ]}>
                    Ayuda
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        height: 80,
        borderTopLeftRadius: 24, // Más redondeado
        borderTopRightRadius: 24,
        paddingHorizontal: 35, // Más espacio lateral
        paddingBottom: 20,
        alignItems: 'center',
        justifyContent: 'space-between',
        // Sombra suave
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 15,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
    },
    tabLabel: {
        fontSize: 11,
        marginTop: 4,
        fontWeight: '500',
    },
    centerButtonContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        top: -25, // Un poco más elevado
    },
    centerButton: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#0f172a', // Color Corporativo Dark
        alignItems: 'center',
        justifyContent: 'center',
        // Sombra del botón
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 10,
        borderWidth: 4,
        borderColor: '#fff', // Borde blanco para separar del fondo
    },
    centerLabel: {
        fontSize: 11,
        marginTop: 4,
        color: '#0f172a',
        fontWeight: '700',
    }
});

export default BottomNavbar;
