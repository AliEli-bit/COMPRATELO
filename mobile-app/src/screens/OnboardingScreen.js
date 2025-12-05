import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    FlatList,
    Image,
    SafeAreaView
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const slides = [
    {
        id: '1',
        title: 'CrediLink',
        subtitle: 'Compra ahora, paga después sin complicaciones',
        icon: 'cart-outline',
        iconType: 'ionicons',
        color: '#2C2C2C'
    },
    {
        id: '2',
        title: 'CRÉDITO INSTANTÁNEO',
        subtitle: 'Aprobación en minutos, sin papeleos ni trámites largos',
        icon: 'flash-outline',
        iconType: 'ionicons',
        color: '#2C2C2C'
    },
    {
        id: '3',
        title: 'SEGUIMIENTO EN TIEMPO REAL',
        subtitle: 'Rastrea tus pedidos y pagos desde un solo lugar',
        icon: 'location-outline',
        iconType: 'ionicons',
        color: '#2C2C2C'
    }
];

export default function OnboardingScreen({ navigation }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const viewabilityConfig = {
        itemVisiblePercentThreshold: 50
    };

    const renderSlide = ({ item }) => (
        <View style={styles.slide}>
            <View style={styles.iconContainer}>
                <Ionicons name={item.icon} size={120} color={item.color} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
    );

    const renderDots = () => (
        <View style={styles.dotsContainer}>
            {slides.map((_, index) => (
                <View
                    key={index}
                    style={[
                        styles.dot,
                        index === currentIndex ? styles.activeDot : styles.inactiveDot
                    ]}
                />
            ))}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Indicadores de progreso */}
            {renderDots()}

            {/* Botón de ayuda (opcional) */}
            <TouchableOpacity style={styles.helpButton}>
                <Ionicons name="headset-outline" size={24} color="#64748b" />
            </TouchableOpacity>

            {/* Slides */}
            <FlatList
                ref={flatListRef}
                data={slides}
                renderItem={renderSlide}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={item => item.id}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                style={styles.flatList}
            />

            {/* Botones de acción */}
            <View style={styles.buttonsContainer}>
                <TouchableOpacity
                    style={styles.signInButton}
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={styles.signInText}>Iniciar Sesión</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.signUpButton}
                    onPress={() => navigation.navigate('Register')}
                >
                    <Text style={styles.signUpText}>Registrarse</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 20,
        gap: 8,
    },
    dot: {
        height: 3,
        borderRadius: 2,
    },
    activeDot: {
        width: 24,
        backgroundColor: '#2C2C2C',
    },
    inactiveDot: {
        width: 8,
        backgroundColor: '#cbd5e1',
    },
    helpButton: {
        position: 'absolute',
        top: 60,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        zIndex: 10,
    },
    flatList: {
        flex: 1,
    },
    slide: {
        width: width,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    iconContainer: {
        marginBottom: 60,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#2C2C2C',
        textAlign: 'center',
        marginBottom: 16,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    buttonsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 12,
    },
    signInButton: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 16,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    signInText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2C2C2C',
    },
    signUpButton: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 16,
        backgroundColor: '#2C2C2C',
        alignItems: 'center',
        justifyContent: 'center',
    },
    signUpText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
