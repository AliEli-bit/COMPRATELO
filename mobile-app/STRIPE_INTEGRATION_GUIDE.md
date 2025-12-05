# Guía: Implementar Pagos Reales con Stripe en React Native

## 📋 Requisitos Previos

1. **Cuenta de Stripe**
   - Crear cuenta en https://stripe.com
   - Obtener las API keys (Publishable Key y Secret Key)
   - Configurar las keys en el servidor (.env)

2. **Configuración del Servidor**
   ```bash
   # En /server/.env
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```

## 🔧 Paso 1: Instalar Dependencias

```bash
cd /Users/macbookpro/Desktop/equipo3/mobile-app

# Instalar Stripe SDK para React Native
npm install @stripe/stripe-react-native

# Para Expo (si usas Expo)
npx expo install @stripe/stripe-react-native
```

## 📱 Paso 2: Configurar Stripe Provider

### Actualizar `App.js`:

```javascript
import { StripeProvider } from '@stripe/stripe-react-native';

// Tu Stripe Publishable Key (obtenerla del servidor o config)
const STRIPE_PUBLISHABLE_KEY = 'pk_test_...'; // Reemplazar con tu key real

export default function App() {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <CartProvider>
        <View style={styles.container}>
          <StatusBar style="auto" />
          {renderScreen()}
        </View>
      </CartProvider>
    </StripeProvider>
  );
}
```

## 💳 Paso 3: Actualizar CheckoutScreen

### Opción A: Usar CardField (Recomendado)

```javascript
import { CardField, useStripe } from '@stripe/stripe-react-native';

export default function CheckoutScreen({ navigation }) {
    const { confirmPayment } = useStripe();
    const [cardDetails, setCardDetails] = useState(null);

    // ... resto del código ...

    const handlePayment = async () => {
        if (!cardDetails?.complete) {
            Alert.alert('Error', 'Por favor completa los datos de la tarjeta');
            return;
        }

        try {
            setLoading(true);

            // 1. Sincronizar carrito con backend
            await syncCartWithBackend();

            // 2. Crear Payment Intent en el servidor
            const response = await api.post('/carrito/crear-pago', {
                direccionEnvio: {
                    calle: deliveryAddress || 'Ubicación actual',
                    ciudad: 'Santa Cruz',
                    estado: 'Santa Cruz',
                    codigoPostal: '0000',
                    pais: 'Bolivia',
                    latitud: -17.7863,
                    longitud: -63.1812
                },
                datosContacto: {
                    nombre: 'Cliente',
                    telefono: '00000000',
                    email: 'cliente@example.com'
                }
            });

            const { clientSecret, ordenId } = response.data;

            // 3. Confirmar pago con Stripe
            const { error, paymentIntent } = await confirmPayment(clientSecret, {
                paymentMethodType: 'Card',
            });

            if (error) {
                console.error('Error en Stripe:', error);
                Alert.alert('Error de Pago', error.message);
                return;
            }

            // 4. Verificar estado del pago
            if (paymentIntent.status === 'succeeded') {
                // 5. Confirmar en el servidor
                const confirmResponse = await api.post('/carrito/confirmar-pago', {
                    ordenId: ordenId,
                    paymentIntentId: paymentIntent.id,
                });

                console.log('Pago confirmado:', confirmResponse.data);

                Alert.alert(
                    '¡Compra exitosa!',
                    `Tu pedido ha sido procesado correctamente.\n\nTotal pagado: $${financingData?.initialPayment.toFixed(2)}`,
                    [{
                        text: 'OK',
                        onPress: () => {
                            clearCart();
                            navigation.navigate('Providers');
                        }
                    }]
                );
            }

        } catch (error) {
            console.error('Error:', error);
            Alert.alert('Error', error.message || 'No se pudo procesar el pago');
        } finally {
            setLoading(false);
        }
    };

    // En el render, reemplazar los inputs de tarjeta con CardField:
    return (
        // ... código existente ...
        
        {/* Reemplazar los TextInput de tarjeta con: */}
        <CardField
            postalCodeEnabled={false}
            placeholders={{
                number: '4242 4242 4242 4242',
            }}
            cardStyle={{
                backgroundColor: '#FFFFFF',
                textColor: '#1e293b',
                borderWidth: 1,
                borderColor: '#e2e8f0',
                borderRadius: 10,
            }}
            style={{
                width: '100%',
                height: 50,
                marginVertical: 16,
            }}
            onCardChange={(cardDetails) => {
                setCardDetails(cardDetails);
            }}
        />
    );
}
```

### Opción B: Crear Payment Method Manualmente

```javascript
import { createPaymentMethod } from '@stripe/stripe-react-native';

const handlePayment = async () => {
    try {
        setLoading(true);

        // 1. Crear Payment Method con los datos de la tarjeta
        const { error, paymentMethod } = await createPaymentMethod({
            paymentMethodType: 'Card',
            card: {
                number: cardNumber.replace(/\s/g, ''),
                expMonth: parseInt(cardExpiry.split('/')[0]),
                expYear: parseInt('20' + cardExpiry.split('/')[1]),
                cvc: cardCvc,
            },
        });

        if (error) {
            Alert.alert('Error', error.message);
            return;
        }

        // 2. Crear Payment Intent en el servidor
        const response = await api.post('/carrito/crear-pago', {
            // ... datos de envío ...
        });

        const { clientSecret, ordenId } = response.data;

        // 3. Confirmar el pago
        const { error: confirmError, paymentIntent } = await confirmPayment(
            clientSecret,
            {
                paymentMethodType: 'Card',
                paymentMethodData: {
                    paymentMethodId: paymentMethod.id,
                },
            }
        );

        if (confirmError) {
            Alert.alert('Error', confirmError.message);
            return;
        }

        // 4. Confirmar en el servidor
        if (paymentIntent.status === 'succeeded') {
            await api.post('/carrito/confirmar-pago', {
                ordenId,
                paymentIntentId: paymentIntent.id,
            });

            Alert.alert('¡Éxito!', 'Pago procesado correctamente');
            clearCart();
            navigation.navigate('Providers');
        }

    } catch (error) {
        console.error('Error:', error);
        Alert.alert('Error', error.message);
    } finally {
        setLoading(false);
    }
};
```

## 🧪 Paso 4: Tarjetas de Prueba de Stripe

Para testing, usa estas tarjetas:

- **Pago exitoso**: `4242 4242 4242 4242`
- **Requiere autenticación**: `4000 0025 0000 3155`
- **Pago rechazado**: `4000 0000 0000 9995`
- **Fondos insuficientes**: `4000 0000 0000 9995`

Cualquier fecha futura y CVC de 3 dígitos funcionan.

## 🔒 Paso 5: Seguridad

**IMPORTANTE**: Nunca expongas tu Secret Key en el frontend.

```javascript
// ❌ MAL - No hacer esto
const STRIPE_SECRET_KEY = 'sk_test_...';

// ✅ BIEN - Solo usar Publishable Key en el frontend
const STRIPE_PUBLISHABLE_KEY = 'pk_test_...';
```

## 📊 Paso 6: Obtener Publishable Key del Servidor

Para mayor seguridad, obtén la key del servidor:

```javascript
// Crear endpoint en el servidor
// server/routes/config.routes.js
router.get('/stripe-config', (req, res) => {
  res.json({
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
});

// En el frontend
const [publishableKey, setPublishableKey] = useState('');

useEffect(() => {
  const fetchConfig = async () => {
    const response = await api.get('/config/stripe-config');
    setPublishableKey(response.data.publishableKey);
  };
  fetchConfig();
}, []);

// Usar en StripeProvider
<StripeProvider publishableKey={publishableKey}>
```

## 🎯 Resumen del Flujo Completo

1. **Usuario ingresa datos de tarjeta** → CardField captura
2. **Click en "Pagar"** → Sincroniza carrito con backend
3. **Backend crea Payment Intent** → Retorna clientSecret
4. **Frontend confirma con Stripe** → confirmPayment()
5. **Stripe procesa el pago** → Retorna paymentIntent
6. **Frontend notifica al backend** → POST /confirmar-pago
7. **Backend verifica con Stripe** → Actualiza orden
8. **Frontend muestra éxito** → Limpia carrito

## 🔍 Debugging

```javascript
// Habilitar logs de Stripe
import { initStripe } from '@stripe/stripe-react-native';

await initStripe({
  publishableKey: STRIPE_PUBLISHABLE_KEY,
  merchantIdentifier: 'merchant.com.credilink',
  urlScheme: 'credilink',
  setReturnUrlSchemeOnAndroid: true,
});
```

## 📚 Recursos

- [Stripe React Native Docs](https://stripe.com/docs/payments/accept-a-payment?platform=react-native)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Payment Intents API](https://stripe.com/docs/api/payment_intents)

## ⚠️ Notas Importantes

1. **3D Secure**: Algunos pagos requieren autenticación adicional
2. **Webhooks**: Configura webhooks en Stripe para notificaciones
3. **Errores**: Maneja todos los posibles errores de Stripe
4. **Moneda**: Asegúrate de usar la moneda correcta (MXN, USD, etc.)
5. **Monto**: Stripe usa centavos (multiplica por 100)

## 🚀 Próximos Pasos

1. Instalar `@stripe/stripe-react-native`
2. Obtener Publishable Key de Stripe
3. Configurar StripeProvider en App.js
4. Reemplazar inputs con CardField
5. Implementar confirmPayment
6. Probar con tarjetas de prueba
7. Configurar webhooks para producción
