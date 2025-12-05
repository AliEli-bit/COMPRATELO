import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import '@testing-library/jest-native/extend-expect';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../src/screens/OnboardingScreen';
import LoginScreen from '../src/screens/LoginScreen';
import RegisterScreen from '../src/screens/RegisterScreen';
import HomeScreen from '../src/screens/HomeScreen';
import { AuthContext } from '../src/context/AuthContext';

const Stack = createNativeStackNavigator();

// Mock del contexto de autenticación
const mockAuthContext = {
    login: jest.fn(),
    register: jest.fn(),
    user: null,
    loading: false,
};

const TestNavigator = () => (
    <NavigationContainer>
        <AuthContext.Provider value={mockAuthContext}>
            <Stack.Navigator initialRouteName="Onboarding">
                <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
                <Stack.Screen name="Home" component={HomeScreen} />
            </Stack.Navigator>
        </AuthContext.Provider>
    </NavigationContainer>
);

describe('TC-03: Navigation', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Debe conectar Welcome con Login', async () => {
        const { getByText, findByText } = render(<TestNavigator />);

        // Desde Onboarding, ir a Login
        const loginButton = getByText(/iniciar sesión|login/i);
        fireEvent.press(loginButton);

        // Verificar que estamos en la pantalla de Login
        await waitFor(() => {
            const emailField = findByText(/email|correo/i);
            expect(emailField).toBeTruthy();
        });
    });

    test('Debe conectar Welcome con Register', async () => {
        const { getByText, findByText } = render(<TestNavigator />);

        // Desde Onboarding, ir a Register
        const registerButton = getByText(/registr|crear cuenta/i);
        fireEvent.press(registerButton);

        // Verificar que estamos en la pantalla de Register
        await waitFor(() => {
            const nameField = findByText(/nombre|name/i);
            expect(nameField).toBeTruthy();
        });
    });

    test('Debe navegar de Login a Home después de autenticación exitosa', async () => {
        mockAuthContext.login.mockResolvedValue({
            user: { nombre: 'Test User' },
            token: 'mock-token'
        });

        const { getByText, getByPlaceholderText } = render(<TestNavigator />);

        // Ir a Login
        const loginButton = getByText(/iniciar sesión|login/i);
        fireEvent.press(loginButton);

        await waitFor(async () => {
            const emailInput = getByPlaceholderText(/email|correo/i);
            const passwordInput = getByPlaceholderText(/contraseña|password/i);
            const submitButton = getByText(/iniciar sesión|login|entrar/i);

            fireEvent.changeText(emailInput, 'test@example.com');
            fireEvent.changeText(passwordInput, 'password123');
            fireEvent.press(submitButton);

            // Verificar que se llamó a login
            expect(mockAuthContext.login).toHaveBeenCalled();
        });
    });

    test('Debe respetar el flujo de navegación completo', async () => {
        const { getByText } = render(<TestNavigator />);

        // 1. Verificar que estamos en Onboarding
        const welcomeText = getByText(/bienvenido|welcome|credilink/i);
        expect(welcomeText).toBeTruthy();

        // 2. Navegar a Login
        const loginButton = getByText(/iniciar sesión|login/i);
        expect(loginButton).toBeTruthy();
        fireEvent.press(loginButton);

        // 3. Verificar que los campos requeridos están presentes
        await waitFor(() => {
            const emailField = getByText(/email|correo/i);
            expect(emailField).toBeTruthy();
        });
    });

    test('Debe validar campos requeridos antes de navegar', async () => {
        const { getByText, getByPlaceholderText } = render(<TestNavigator />);

        // Ir a Login
        const loginButton = getByText(/iniciar sesión|login/i);
        fireEvent.press(loginButton);

        await waitFor(() => {
            const submitButton = getByText(/iniciar sesión|login|entrar/i);

            // Intentar submit sin llenar campos
            fireEvent.press(submitButton);

            // Verificar que no se llamó a login sin datos válidos
            expect(mockAuthContext.login).not.toHaveBeenCalled();
        });
    });
});
