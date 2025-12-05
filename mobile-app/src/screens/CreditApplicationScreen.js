import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    Switch,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import api from '../services/api';

export default function CreditApplicationScreen({ navigation }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasActiveCredit, setHasActiveCredit] = useState(false);
    const [wallet, setWallet] = useState(null);
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [pendingSolicitud, setPendingSolicitud] = useState(null);
    const [checkingStatus, setCheckingStatus] = useState(true);

    const [formData, setFormData] = useState({
        datosPersonales: {
            nombre: '',
            carneIdentidad: '',
            ubicacion: {
                latitud: null,
                longitud: null,
                direccionCompleta: ''
            }
        },
        situacionLaboral: {
            tipo: '',
            empresa: '',
            descripcionActividad: '',
            ingresoMensual: '',
            antiguedad: ''
        },
        estabilidadFinanciera: {
            tieneDeudas: false,
            montoDeuda: '',
            personasDependientes: 0
        },
        montoSolicitado: ''
    });

    // Verificar si el usuario tiene crédito activo o solicitud pendiente
    useEffect(() => {
        checkCreditStatus();
    }, []);

    const checkCreditStatus = async () => {
        try {
            setCheckingStatus(true);

            // Verificar wallet
            const walletResponse = await api.get('/wallet/mi-wallet').catch(() => null);
            if (walletResponse?.data) {
                const walletData = walletResponse.data;
                if (walletData.credit_status === 'ACTIVE' ||
                    (walletData.limiteCredito > 0 && walletData.saldoDisponible !== undefined)) {
                    setHasActiveCredit(true);
                    setWallet(walletData);
                    setCheckingStatus(false);
                    return;
                }
            }

            // Verificar si tiene solicitud pendiente
            const solicitudResponse = await api.get('/solicitudes/mis-solicitudes').catch(() => null);
            if (solicitudResponse?.data && solicitudResponse.data.length > 0) {
                // Buscar solicitud pendiente
                const pendiente = solicitudResponse.data.find(s => s.estado === 'PENDIENTE');
                if (pendiente) {
                    setPendingSolicitud(pendiente);
                }
            }

            setHasActiveCredit(false);
        } catch (error) {
            console.error('Error verificando estado:', error);
            setHasActiveCredit(false);
        } finally {
            setCheckingStatus(false);
        }
    };

    const handleChange = (section, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const nextStep = () => {
        // Validar campos del paso actual antes de avanzar
        if (step === 1) {
            if (!formData.datosPersonales.nombre || !formData.datosPersonales.carneIdentidad) {
                Alert.alert('Campos requeridos', 'Por favor completa todos los campos');
                return;
            }
        } else if (step === 2) {
            if (!formData.situacionLaboral.tipo || !formData.situacionLaboral.ingresoMensual) {
                Alert.alert('Campos requeridos', 'Por favor completa todos los campos');
                return;
            }
        }
        setStep(prev => prev + 1);
    };

    const prevStep = () => setStep(prev => prev - 1);

    const getLocation = async () => {
        try {
            setLoadingLocation(true);

            // Solicitar permisos de ubicación
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permiso Denegado',
                    'Necesitamos acceso a tu ubicación para completar la solicitud.'
                );
                setLoadingLocation(false);
                return;
            }

            // Obtener ubicación actual
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const { latitude, longitude } = location.coords;

            // Obtener dirección desde coordenadas (reverse geocoding)
            const addressResponse = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            let direccionCompleta = '';
            if (addressResponse && addressResponse.length > 0) {
                const address = addressResponse[0];
                direccionCompleta = `${address.street || ''} ${address.streetNumber || ''}, ${address.city || ''}, ${address.region || ''}`.trim();
            }

            // Actualizar formData con la ubicación
            setFormData(prev => ({
                ...prev,
                datosPersonales: {
                    ...prev.datosPersonales,
                    ubicacion: {
                        latitud: latitude,
                        longitud: longitude,
                        direccionCompleta: direccionCompleta || `Lat: ${latitude.toFixed(4)}, Long: ${longitude.toFixed(4)}`
                    }
                }
            }));

            Alert.alert('Ubicación Capturada', 'Tu ubicación ha sido guardada exitosamente.');

        } catch (error) {
            console.error('Error obteniendo ubicación:', error);
            Alert.alert(
                'Error',
                'No se pudo obtener tu ubicación. Por favor ingresa la dirección manualmente.'
            );
        } finally {
            setLoadingLocation(false);
        }
    };

    const submitForm = async () => {
        if (!formData.montoSolicitado || parseFloat(formData.montoSolicitado) < 100) {
            Alert.alert('Monto inválido', 'El monto mínimo es $100 USD');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/solicitudes', formData);

            Alert.alert(
                '¡Solicitud Enviada! 🎉',
                'Tu solicitud de crédito ha sido enviada exitosamente. Te notificaremos cuando sea aprobada.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.navigate('Providers')
                    }
                ]
            );
        } catch (error) {
            console.error('Error al enviar solicitud:', error);

            if (error.response?.status === 400 && error.response?.data?.code === 'CREDIT_ALREADY_ACTIVE') {
                Alert.alert(
                    'Crédito Activo',
                    error.response.data.message || 'Ya tienes una línea de crédito activa'
                );
            } else {
                Alert.alert(
                    'Error',
                    error.response?.data?.message || 'Error al enviar la solicitud. Por favor intenta de nuevo.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Renderizar indicador de pasos
    const renderStepIndicator = () => (
        <View style={styles.stepsContainer}>
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
                <Text style={[styles.stepText, step >= 1 && styles.stepTextActive]}>Personal</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
                <Text style={[styles.stepText, step >= 2 && styles.stepTextActive]}>Laboral</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, step >= 3 && styles.stepDotActive]} />
                <Text style={[styles.stepText, step >= 3 && styles.stepTextActive]}>Financiera</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepWrapper}>
                <View style={[styles.stepDot, step >= 4 && styles.stepDotActive]} />
                <Text style={[styles.stepText, step >= 4 && styles.stepTextActive]}>Monto</Text>
            </View>
        </View>
    );

    // Paso 1: Datos Personales
    const renderStep1 = () => (
        <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Datos Personales</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nombre Completo *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej. Juan Pérez"
                    value={formData.datosPersonales.nombre}
                    onChangeText={(value) => handleChange('datosPersonales', 'nombre', value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Carné de Identidad *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej. 1-2345-6789"
                    value={formData.datosPersonales.carneIdentidad}
                    onChangeText={(value) => handleChange('datosPersonales', 'carneIdentidad', value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ubicación *</Text>

                {/* Botón para obtener ubicación GPS */}
                <TouchableOpacity
                    style={[styles.locationButton, loadingLocation && styles.buttonDisabled]}
                    onPress={getLocation}
                    disabled={loadingLocation}
                >
                    {loadingLocation ? (
                        <ActivityIndicator color="#10b981" size="small" />
                    ) : (
                        <>
                            <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#10b981" />
                            <Text style={styles.locationButtonText}>Usar Mi Ubicación GPS</Text>
                        </>
                    )}
                </TouchableOpacity>

                <Text style={styles.orText}>o ingresa manualmente:</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Ej. Calle 5 Oeste, Equipetrol"
                    value={formData.datosPersonales.ubicacion.direccionCompleta}
                    onChangeText={(value) => handleChange('datosPersonales', 'ubicacion', {
                        ...formData.datosPersonales.ubicacion,
                        direccionCompleta: value
                    })}
                    multiline
                />

                {formData.datosPersonales.ubicacion.latitud && (
                    <View style={styles.locationInfo}>
                        <MaterialCommunityIcons name="check-circle" size={16} color="#10b981" />
                        <Text style={styles.locationInfoText}>
                            Ubicación GPS guardada
                        </Text>
                    </View>
                )}
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
                <Text style={styles.primaryButtonText}>Siguiente</Text>
                <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
            </TouchableOpacity>
        </View>
    );

    // Paso 2: Situación Laboral
    const renderStep2 = () => {
        const tiposEmpleo = [
            { label: 'Empleado Dependiente', value: 'Asalariado' },
            { label: 'Independiente / Freelance', value: 'Independiente' },
            { label: 'Otro', value: 'Otro' },
        ];

        const rangosIngreso = [
            { label: 'Menos de $500', value: '0-500' },
            { label: '$500 - $1,000', value: '500-1000' },
            { label: '$1,000 - $2,000', value: '1000-2000' },
            { label: '$2,000 - $5,000', value: '2000-5000' },
            { label: 'Más de $5,000', value: '5000+' },
        ];

        const antiguedades = [
            { label: 'Menos de 6 meses', value: '0-6' },
            { label: '6 meses - 1 año', value: '6-12' },
            { label: '1 - 2 años', value: '12-24' },
            { label: '2 - 5 años', value: '24-60' },
            { label: 'Más de 5 años', value: '60+' },
        ];

        const showPicker = (options, currentValue, field) => {
            const optionLabels = options.map(opt => opt.label);
            const cancelButtonIndex = options.length;

            Alert.alert(
                'Selecciona una opción',
                '',
                [
                    ...options.map((option) => ({
                        text: option.label,
                        onPress: () => handleChange('situacionLaboral', field, option.value)
                    })),
                    {
                        text: 'Cancelar',
                        style: 'cancel'
                    }
                ],
                { cancelable: true }
            );
        };

        const getSelectedLabel = (options, value) => {
            const option = options.find(opt => opt.value === value);
            return option ? option.label : 'Selecciona una opción';
        };

        return (
            <View style={styles.formContainer}>
                <Text style={styles.sectionTitle}>Situación Laboral</Text>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Tipo de Empleo *</Text>
                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={() => showPicker(tiposEmpleo, formData.situacionLaboral.tipo, 'tipo')}
                    >
                        <Text style={[
                            styles.selectButtonText,
                            !formData.situacionLaboral.tipo && styles.selectButtonPlaceholder
                        ]}>
                            {getSelectedLabel(tiposEmpleo, formData.situacionLaboral.tipo)}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color="#64748b" />
                    </TouchableOpacity>
                </View>

                {/* Mostrar campo empresa solo si es Asalariado */}
                {formData.situacionLaboral.tipo === 'Asalariado' && (
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Empresa *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre de la empresa"
                            value={formData.situacionLaboral.empresa}
                            onChangeText={(value) => handleChange('situacionLaboral', 'empresa', value)}
                        />
                    </View>
                )}

                {/* Mostrar descripción de actividad solo si es Independiente */}
                {formData.situacionLaboral.tipo === 'Independiente' && (
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Descripción de Actividad *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Describe tu actividad"
                            value={formData.situacionLaboral.descripcionActividad}
                            onChangeText={(value) => handleChange('situacionLaboral', 'descripcionActividad', value)}
                            multiline
                        />
                    </View>
                )}

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Ingreso Mensual *</Text>
                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={() => showPicker(rangosIngreso, formData.situacionLaboral.ingresoMensual, 'ingresoMensual')}
                    >
                        <Text style={[
                            styles.selectButtonText,
                            !formData.situacionLaboral.ingresoMensual && styles.selectButtonPlaceholder
                        ]}>
                            {getSelectedLabel(rangosIngreso, formData.situacionLaboral.ingresoMensual)}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color="#64748b" />
                    </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Antigüedad Laboral *</Text>
                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={() => showPicker(antiguedades, formData.situacionLaboral.antiguedad, 'antiguedad')}
                    >
                        <Text style={[
                            styles.selectButtonText,
                            !formData.situacionLaboral.antiguedad && styles.selectButtonPlaceholder
                        ]}>
                            {getSelectedLabel(antiguedades, formData.situacionLaboral.antiguedad)}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color="#64748b" />
                    </TouchableOpacity>
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.secondaryButton} onPress={prevStep}>
                        <MaterialCommunityIcons name="arrow-left" size={18} color="#64748b" />
                        <Text style={styles.secondaryButtonText}>Atrás</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
                        <Text style={styles.primaryButtonText}>Siguiente</Text>
                        <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // Paso 3: Estabilidad Financiera
    const renderStep3 = () => {
        const opcionesDependientes = [
            { label: '0 (Ninguno)', value: 0 },
            { label: '1', value: 1 },
            { label: '2', value: 2 },
            { label: '3', value: 3 },
            { label: '4 o más', value: 4 },
        ];

        const showPickerDependientes = () => {
            Alert.alert(
                'Personas Dependientes',
                'Selecciona el número de personas que dependen de ti',
                [
                    ...opcionesDependientes.map((option) => ({
                        text: option.label,
                        onPress: () => handleChange('estabilidadFinanciera', 'personasDependientes', option.value)
                    })),
                    {
                        text: 'Cancelar',
                        style: 'cancel'
                    }
                ],
                { cancelable: true }
            );
        };

        const getSelectedDependientes = () => {
            const option = opcionesDependientes.find(opt => opt.value === formData.estabilidadFinanciera.personasDependientes);
            return option ? option.label : 'Selecciona una opción';
        };

        return (
            <View style={styles.formContainer}>
                <Text style={styles.sectionTitle}>Estabilidad Financiera</Text>

                <View style={styles.inputGroup}>
                    <View style={styles.switchRow}>
                        <Text style={styles.inputLabel}>¿Tienes deudas actualmente? *</Text>
                        <Switch
                            value={formData.estabilidadFinanciera.tieneDeudas}
                            onValueChange={(value) => {
                                handleChange('estabilidadFinanciera', 'tieneDeudas', value);
                                // Si cambia a false, limpiar montoDeuda
                                if (!value) {
                                    handleChange('estabilidadFinanciera', 'montoDeuda', '');
                                }
                            }}
                            trackColor={{ false: '#e2e8f0', true: '#10b981' }}
                            thumbColor={formData.estabilidadFinanciera.tieneDeudas ? '#fff' : '#f4f3f4'}
                        />
                    </View>
                </View>

                {/* Mostrar campo monto de deuda solo si tiene deudas */}
                {formData.estabilidadFinanciera.tieneDeudas && (
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Monto de Deuda *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. 5000"
                            keyboardType="numeric"
                            value={formData.estabilidadFinanciera.montoDeuda}
                            onChangeText={(value) => handleChange('estabilidadFinanciera', 'montoDeuda', value)}
                        />
                        <Text style={styles.helperText}>Ingresa el monto aproximado de tus deudas</Text>
                    </View>
                )}

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Personas Dependientes *</Text>
                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={showPickerDependientes}
                    >
                        <Text style={[
                            styles.selectButtonText,
                            formData.estabilidadFinanciera.personasDependientes === undefined && styles.selectButtonPlaceholder
                        ]}>
                            {getSelectedDependientes()}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color="#64748b" />
                    </TouchableOpacity>
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.secondaryButton} onPress={prevStep}>
                        <MaterialCommunityIcons name="arrow-left" size={18} color="#64748b" />
                        <Text style={styles.secondaryButtonText}>Atrás</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
                        <Text style={styles.primaryButtonText}>Siguiente</Text>
                        <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // Paso 4: Monto de Financiamiento
    const renderStep4 = () => {
        const monto = parseFloat(formData.montoSolicitado) || 0;
        const montoAprobado = Math.min(monto, 50000); // Máximo $50,000

        return (
            <View style={styles.formContainer}>
                <Text style={styles.sectionTitle}>Monto de Financiamiento</Text>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>¿Cuánto deseas financiar? *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="1000"
                        keyboardType="numeric"
                        value={formData.montoSolicitado}
                        onChangeText={(value) => setFormData(prev => ({ ...prev, montoSolicitado: value }))}
                    />
                    <Text style={styles.helperText}>Monto mínimo: $100 USD | Monto máximo: $50,000 USD</Text>
                </View>

                {monto >= 100 && (
                    <View style={styles.approvalCard}>
                        <MaterialCommunityIcons name="check-circle" size={24} color="#10b981" />
                        <Text style={styles.approvalTitle}>Monto solicitado: ${montoAprobado.toLocaleString()} USD</Text>
                        <Text style={styles.approvalSubtext}>
                            Tu solicitud será revisada por nuestro equipo en las próximas 24-48 hrs.
                        </Text>
                    </View>
                )}

                <View style={styles.termsContainer}>
                    <MaterialCommunityIcons name="information-outline" size={16} color="#64748b" />
                    <Text style={styles.termsText}>Términos y Condiciones</Text>
                </View>
                <Text style={styles.termsList}>
                    • Revisaremos tu solicitud en 24-48 horas{'\n'}
                    • Tasa de interés competitiva según tu perfil{'\n'}
                    • Revisión será enviada vía correo electrónico{'\n'}
                    • La aprobación está sujeta a evaluación crediticia
                </Text>

                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.secondaryButton} onPress={prevStep}>
                        <MaterialCommunityIcons name="arrow-left" size={18} color="#64748b" />
                        <Text style={styles.secondaryButtonText}>Atrás</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.buttonDisabled]}
                        onPress={submitForm}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <MaterialCommunityIcons name="check" size={18} color="#fff" />
                                <Text style={styles.submitButtonText}>Enviar Solicitud</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // Mostrar loading mientras verifica el estado
    if (checkingStatus) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={[styles.container, styles.centerContent]}>
                    <ActivityIndicator size="large" color="#0f172a" />
                    <Text style={styles.loadingText}>Verificando estado...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Si tiene solicitud pendiente, mostrar estado
    if (pendingSolicitud) {
        const fechaSolicitud = new Date(pendingSolicitud.createdAt).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#0A2540" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Solicitud de Crédito</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.centerContent}>
                    <View style={styles.messageCard}>
                        <View style={[styles.iconCircle, { backgroundColor: '#fef3c7' }]}>
                            <MaterialCommunityIcons name="clock-outline" size={48} color="#f59e0b" />
                        </View>
                        <Text style={styles.messageTitle}>Solicitud en Revisión</Text>
                        <Text style={styles.messageText}>
                            Tu solicitud de crédito está siendo evaluada por nuestro equipo. Te notificaremos cuando tengamos una respuesta.
                        </Text>

                        <View style={styles.solicitudInfo}>
                            <View style={styles.solicitudRow}>
                                <Text style={styles.solicitudLabel}>Monto Solicitado:</Text>
                                <Text style={styles.solicitudValue}>
                                    ${pendingSolicitud.montoSolicitado?.toLocaleString('en-US') || '0'}
                                </Text>
                            </View>
                            <View style={styles.solicitudRow}>
                                <Text style={styles.solicitudLabel}>Fecha de Solicitud:</Text>
                                <Text style={styles.solicitudValueSecondary}>
                                    {fechaSolicitud}
                                </Text>
                            </View>
                            <View style={styles.solicitudRow}>
                                <Text style={styles.solicitudLabel}>Estado:</Text>
                                <View style={styles.statusBadge}>
                                    <Text style={styles.statusText}>PENDIENTE</Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.infoBox}>
                            <MaterialCommunityIcons name="information-outline" size={20} color="#3b82f6" />
                            <Text style={styles.infoBoxText}>
                                El proceso de evaluación puede tomar entre 24 y 48 horas. Recibirás una notificación por correo electrónico cuando tu solicitud sea procesada.
                            </Text>
                        </View>

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => navigation.navigate('Providers')}
                        >
                            <Text style={styles.primaryButtonText}>Volver a Tiendas</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    // Si tiene crédito activo, mostrar mensaje
    if (hasActiveCredit && wallet) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#0A2540" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Solicitar Crédito</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView style={styles.scrollView} contentContainerStyle={styles.centerContent}>
                    <View style={styles.messageCard}>
                        <View style={styles.iconCircle}>
                            <MaterialCommunityIcons name="check-circle" size={48} color="#10b981" />
                        </View>
                        <Text style={styles.messageTitle}>Ya tienes una línea de crédito activa</Text>
                        <Text style={styles.messageText}>
                            No puedes solicitar un nuevo crédito mientras tengas uno activo. Usa tu saldo disponible para tus compras.
                        </Text>

                        <View style={styles.walletInfo}>
                            <View style={styles.walletRow}>
                                <Text style={styles.walletLabel}>Saldo Disponible:</Text>
                                <Text style={styles.walletValue}>
                                    ${wallet.saldoDisponible?.toFixed(2) || '0.00'}
                                </Text>
                            </View>
                            <View style={styles.walletRow}>
                                <Text style={styles.walletLabel}>Límite Total:</Text>
                                <Text style={styles.walletValueSecondary}>
                                    ${wallet.limiteCredito?.toLocaleString() || '0'}
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => navigation.navigate('Providers')}
                        >
                            <Text style={styles.primaryButtonText}>Ver Tiendas</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#0A2540" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Solicitar Crédito</Text>
                <View style={{ width: 40 }} />
            </View>

            {renderStepIndicator()}

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.pageTitle}>Paso {step} de 4</Text>
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}
                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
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
        backgroundColor: '#f8fafc',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    stepsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 20,
        backgroundColor: '#ffffff',
    },
    stepWrapper: {
        alignItems: 'center',
        flexDirection: 'column',
        gap: 6,
    },
    stepDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#e2e8f0',
    },
    stepDotActive: {
        backgroundColor: '#0f172a',
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    stepText: {
        fontSize: 10,
        color: '#94a3b8',
        fontWeight: '500',
    },
    stepTextActive: {
        color: '#0f172a',
        fontWeight: '600',
    },
    stepLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#f1f5f9',
        marginHorizontal: 8,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
    },
    centerContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    pageTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 24,
        letterSpacing: -0.5,
    },
    formContainer: {
        gap: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#0f172a',
        marginBottom: 8,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#64748b',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        padding: 16,
        fontSize: 15,
        color: '#0f172a',
    },
    helperText: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 6,
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: '#0f172a',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },
    secondaryButton: {
        flex: 1,
        backgroundColor: '#f8fafc',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginRight: 8,
    },
    secondaryButtonText: {
        color: '#64748b',
        fontSize: 15,
        fontWeight: '600',
    },
    submitButton: {
        flex: 1,
        backgroundColor: '#10b981',
        paddingVertical: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginLeft: 8,
    },
    submitButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },
    buttonRow: {
        flexDirection: 'row',
        marginTop: 16,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    approvalCard: {
        backgroundColor: '#f0fdf4',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#dcfce7',
        alignItems: 'center',
        gap: 8,
    },
    approvalTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#15803d',
    },
    approvalSubtext: {
        fontSize: 13,
        color: '#166534',
        textAlign: 'center',
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 16,
    },
    termsText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    termsList: {
        fontSize: 13,
        color: '#64748b',
        lineHeight: 20,
        marginTop: 8,
    },
    messageCard: {
        backgroundColor: '#ffffff',
        padding: 24,
        borderRadius: 16,
        alignItems: 'center',
        gap: 16,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f0fdf4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    messageTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
        textAlign: 'center',
    },
    messageText: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 20,
    },
    walletInfo: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
        width: '100%',
        gap: 12,
    },
    walletRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    walletLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    walletValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    walletValueSecondary: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    selectButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        padding: 16,
    },
    selectButtonText: {
        fontSize: 15,
        color: '#0f172a',
        flex: 1,
    },
    selectButtonPlaceholder: {
        color: '#94a3b8',
    },
    locationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#f0fdf4',
        borderWidth: 1,
        borderColor: '#dcfce7',
        paddingVertical: 14,
        borderRadius: 10,
        marginBottom: 12,
    },
    locationButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#10b981',
    },
    orText: {
        fontSize: 13,
        color: '#94a3b8',
        textAlign: 'center',
        marginBottom: 12,
    },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        padding: 8,
        backgroundColor: '#f0fdf4',
        borderRadius: 8,
    },
    locationInfoText: {
        fontSize: 13,
        color: '#15803d',
        fontWeight: '500',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#64748b',
    },
    solicitudInfo: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
        width: '100%',
        gap: 12,
        marginVertical: 16,
    },
    solicitudRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    solicitudLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    solicitudValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    solicitudValueSecondary: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    statusBadge: {
        backgroundColor: '#fef3c7',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#f59e0b',
    },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: '#eff6ff',
        padding: 12,
        borderRadius: 8,
        gap: 10,
        marginTop: 8,
        marginBottom: 16,
    },
    infoBoxText: {
        flex: 1,
        fontSize: 13,
        color: '#1e40af',
        lineHeight: 18,
    },
});
