import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import authService from '../services/authService';

export default function RegisterScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password || !confirmPassword) {
            Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas no coinciden');
            return;
        }

        setLoading(true);
        try {
            await authService.register(name, email, telefono, password);
            Alert.alert(
                'Éxito',
                'Cuenta creada exitosamente. Ahora puedes iniciar sesión.',
                [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
            );
        } catch (error) {
            console.error('Error de registro:', error);
            let errorMessage = 'Error al crear la cuenta. Intenta de nuevo.';

            if (error.response) {
                if (error.response.data?.message) {
                    errorMessage = error.response.data.message;
                }
            } else if (error.request) {
                errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión.';
            }

            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar style="dark" />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Card Container */}
                <View style={styles.card}>
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <View style={styles.logo}>
                            <View style={styles.cardIcon}>
                                <View style={styles.cardLine1} />
                                <View style={styles.cardLine2} />
                            </View>
                        </View>
                    </View>

                    {/* Título */}
                    <Text style={styles.title}>Únete a CrediLink</Text>
                    <Text style={styles.subtitle}>
                        Regístrate para financiar tus compras con microcréditos accesibles
                    </Text>

                    {/* Formulario */}
                    <View style={styles.form}>
                        {/* Nombre */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nombre completo</Text>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputIcon}>👤</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Tu nombre"
                                    placeholderTextColor="#9ca3af"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

                        {/* Email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Correo electrónico</Text>
                            <View style={styles.inputContainer}>
                                <View style={styles.mailIcon}>
                                    <View style={styles.mailEnvelope} />
                                    <View style={styles.mailFlap} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    placeholder="ejemplo@correo.com"
                                    placeholderTextColor="#9ca3af"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Teléfono */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Teléfono</Text>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputIcon}>📞</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="1234567890"
                                    placeholderTextColor="#9ca3af"
                                    value={telefono}
                                    onChangeText={setTelefono}
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>

                        {/* Contraseña */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Contraseña</Text>
                            <View style={styles.inputContainer}>
                                <View style={styles.lockIcon}>
                                    <View style={styles.lockBody} />
                                    <View style={styles.lockShackle} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor="#9ca3af"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={true}
                                />
                            </View>
                        </View>

                        {/* Confirmar Contraseña */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirmar contraseña</Text>
                            <View style={styles.inputContainer}>
                                <View style={styles.lockIcon}>
                                    <View style={styles.lockBody} />
                                    <View style={styles.lockShackle} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor="#9ca3af"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={true}
                                />
                            </View>
                        </View>

                        {/* Botón */}
                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Text style={styles.buttonText}>Crear Cuenta</Text>
                                    <Text style={styles.buttonArrow}>→</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Link a login */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text style={styles.footerLink}>Inicia sesión</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
        paddingTop: 60,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
        borderWidth: 0,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    logo: {
        width: 64,
        height: 64,
        backgroundColor: '#6366F1',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardIcon: {
        width: 32,
        height: 24,
        justifyContent: 'center',
    },
    cardLine1: {
        width: '100%',
        height: 3,
        backgroundColor: '#ffffff',
        borderRadius: 2,
        marginBottom: 6,
    },
    cardLine2: {
        width: '70%',
        height: 3,
        backgroundColor: '#ffffff',
        borderRadius: 2,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#6366F1',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6c757d',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 20,
    },
    form: {
        width: '100%',
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        paddingHorizontal: 12,
        height: 48,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    mailIcon: {
        width: 20,
        height: 16,
        marginRight: 8,
        position: 'relative',
    },
    mailEnvelope: {
        width: 20,
        height: 16,
        borderWidth: 1.5,
        borderColor: '#9ca3af',
        borderRadius: 2,
    },
    mailFlap: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        borderLeftWidth: 10,
        borderRightWidth: 10,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: '#9ca3af',
    },
    lockIcon: {
        width: 16,
        height: 20,
        marginRight: 8,
        position: 'relative',
    },
    lockBody: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: 16,
        height: 12,
        backgroundColor: '#9ca3af',
        borderRadius: 2,
    },
    lockShackle: {
        position: 'absolute',
        top: 0,
        left: 3,
        width: 10,
        height: 10,
        borderWidth: 1.5,
        borderColor: '#9ca3af',
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5,
        borderBottomWidth: 0,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#6366F1',
    },
    button: {
        backgroundColor: '#6366F1',
        borderRadius: 12,
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
        marginRight: 8,
    },
    buttonArrow: {
        color: '#ffffff',
        fontSize: 18,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 14,
        color: '#6c757d',
    },
    footerLink: {
        fontSize: 14,
        color: '#6366F1',
        fontWeight: '600',
    },
});
