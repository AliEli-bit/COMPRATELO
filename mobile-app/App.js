import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StripeProvider } from '@stripe/stripe-react-native';
import { CartProvider } from './src/context/CartContext';
import api from './src/services/api';

// Components
import BottomNavbar from './src/components/BottomNavbar';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ProvidersScreen from './src/screens/ProvidersScreen';
import WalletScreen from './src/screens/WalletScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import CreditApplicationScreen from './src/screens/CreditApplicationScreen';
import AccountStatementScreen from './src/screens/AccountStatementScreen';
import ChatScreen from './src/screens/ChatScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Onboarding');
  const [routeParams, setRouteParams] = useState({});
  const [stripePublishableKey, setStripePublishableKey] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStripeConfig();
  }, []);

  const fetchStripeConfig = async () => {
    try {
      const response = await api.get('/config/stripe-config');
      setStripePublishableKey(response.data.publishableKey);
      console.log('✅ Stripe Publishable Key cargada');
    } catch (error) {
      console.error('❌ Error al cargar Stripe config:', error);
      // Fallback a tu key de prueba si falla
      setStripePublishableKey('pk_test_51Saj2ZAjxDNP6db3OH90hPxX0Pt4p8cZ1vjtarXtevZpOagBQLbxbCTxwyFoZpJhEsezBrRmFxbqaM7bLBJVGkN9008uJonWdN');
    } finally {
      setLoading(false);
    }
  };

  const navigate = (screenName, params = {}) => {
    setCurrentScreen(screenName);
    setRouteParams(params);
  };

  const goBack = () => {
    // Simple back navigation - goes to Providers screen
    setCurrentScreen('Providers');
    setRouteParams({});
  };

  // Mock navigation object
  const navigation = {
    navigate: navigate,
    goBack: goBack,
  };

  // Mock route object
  const route = {
    params: routeParams,
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Onboarding':
        return <OnboardingScreen navigation={navigation} />;
      case 'Login':
        return <LoginScreen navigation={navigation} />;
      case 'Register':
        return <RegisterScreen navigation={navigation} />;
      case 'Providers':
        return <ProvidersScreen navigation={navigation} />;
      case 'Wallet':
        return <WalletScreen navigation={navigation} />;
      case 'Products':
        return <ProductsScreen navigation={navigation} route={route} />;
      case 'Cart':
        return <CartScreen navigation={navigation} />;
      case 'Checkout':
        return <CheckoutScreen navigation={navigation} />;
      case 'CreditApplication':
        return <CreditApplicationScreen navigation={navigation} />;
      case 'AccountStatement':
        return <AccountStatementScreen navigation={navigation} />;
      case 'Orders':
        return <OrdersScreen navigation={navigation} />;
      case 'Chat':
        return <ChatScreen navigation={navigation} />;
      default:
        return <OnboardingScreen navigation={navigation} />;
    }
  };

  // Mostrar loading mientras se carga la config de Stripe
  if (loading || !stripePublishableKey) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#0A2540" />
      </View>
    );
  }

  // Determinar si mostrar la navbar
  const showNavbar = !['Login', 'Register', 'Onboarding'].includes(currentScreen);

  return (
    <StripeProvider publishableKey={stripePublishableKey}>
      <CartProvider>
        <View style={styles.container}>
          <StatusBar style="auto" />

          {/* Contenedor de Pantallas */}
          <View style={[styles.screenContainer, showNavbar && styles.screenWithNavbar]}>
            {renderScreen()}
          </View>

          {/* Barra de Navegación Flotante */}
          {showNavbar && (
            <BottomNavbar
              currentScreen={currentScreen}
              navigate={navigate}
            />
          )}
        </View>
      </CartProvider>
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screenContainer: {
    flex: 1,
  },
  screenWithNavbar: {
    paddingBottom: 80, // Espacio para que la navbar no tape el contenido
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
});
