import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import '@testing-library/jest-native/extend-expect';
import OnboardingScreen from '../src/screens/OnboardingScreen';
import { NavigationContainer } from '@react-navigation/native';

// Mock de navegación
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => {
    const actualNav = jest.requireActual('@react-navigation/native');
    return {
        ...actualNav,
        useNavigation: () => ({
            navigate: mockNavigate,
        }),
    };
});

describe('TC-02: Welcome Screen', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Debe mostrar opciones de registro e inicio de sesión', () => {
        const { getByText } = render(<OnboardingScreen />);

        // Verificar que existen botones para registro y login
        const loginButton = getByText(/iniciar sesión|login/i);
        const registerButton = getByText(/registr|crear cuenta|sign up/i);

        expect(loginButton).toBeTruthy();
        expect(registerButton).toBeTruthy();
    });

    test('Debe navegar a la pantalla de login al presionar el botón', () => {
        const { getByText } = render(<OnboardingScreen />);

        const loginButton = getByText(/iniciar sesión|login/i);
        fireEvent.press(loginButton);

        // Verificar que se navega a Login
        expect(mockNavigate).toHaveBeenCalledWith('Login');
    });

    test('Debe navegar a la pantalla de registro al presionar el botón', () => {
        const { getByText } = render(<OnboardingScreen />);

        const registerButton = getByText(/registr|crear cuenta|sign up/i);
        fireEvent.press(registerButton);

        // Verificar que se navega a Register
        expect(mockNavigate).toHaveBeenCalledWith('Register');
    });

    test('Debe mostrar información de bienvenida', () => {
        const { getByText } = render(<OnboardingScreen />);

        // Verificar que hay texto de bienvenida
        const welcomeText = getByText(/bienvenido|welcome|credilink|compratelo/i);
        expect(welcomeText).toBeTruthy();
    });

    test('Debe cumplir con el flujo establecido', () => {
        const { getByText } = render(<OnboardingScreen />);

        // Verificar que ambas opciones están disponibles
        const loginButton = getByText(/iniciar sesión|login/i);
        const registerButton = getByText(/registr|crear cuenta/i);

        expect(loginButton).toBeTruthy();
        expect(registerButton).toBeTruthy();

        // Simular selección de login
        fireEvent.press(loginButton);
        expect(mockNavigate).toHaveBeenCalledWith('Login');

        // Limpiar y probar registro
        mockNavigate.mockClear();
        fireEvent.press(registerButton);
        expect(mockNavigate).toHaveBeenCalledWith('Register');
    });
});
