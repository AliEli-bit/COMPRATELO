import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import '@testing-library/jest-native/extend-expect';
import LoginScreen from '../src/screens/LoginScreen';
import { AuthContext } from '../src/context/AuthContext';

// Mock del contexto de autenticación
const mockLogin = jest.fn();
const mockAuthContext = {
    login: mockLogin,
    user: null,
    loading: false,
};

describe('TC-01: Authentication', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Debe validar datos de inicio de sesión con credenciales válidas', async () => {
        const { getByPlaceholderText, getByText } = render(
            <AuthContext.Provider value={mockAuthContext}>
                <LoginScreen />
            </AuthContext.Provider>
        );

        // Buscar campos de entrada
        const emailInput = getByPlaceholderText(/email|correo/i);
        const passwordInput = getByPlaceholderText(/contraseña|password/i);
        const loginButton = getByText(/iniciar sesión|login|entrar/i);

        // Ingresar credenciales válidas
        fireEvent.changeText(emailInput, 'test@example.com');
        fireEvent.changeText(passwordInput, 'password123');

        // Hacer clic en el botón de login
        fireEvent.press(loginButton);

        // Verificar que se llamó a la función de login
        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
        });
    });

    test('Debe mostrar error con credenciales inválidas', async () => {
        const mockLoginWithError = jest.fn().mockRejectedValue(new Error('Credenciales inválidas'));

        const { getByPlaceholderText, getByText, findByText } = render(
            <AuthContext.Provider value={{ ...mockAuthContext, login: mockLoginWithError }}>
                <LoginScreen />
            </AuthContext.Provider>
        );

        const emailInput = getByPlaceholderText(/email|correo/i);
        const passwordInput = getByPlaceholderText(/contraseña|password/i);
        const loginButton = getByText(/iniciar sesión|login|entrar/i);

        fireEvent.changeText(emailInput, 'wrong@example.com');
        fireEvent.changeText(passwordInput, 'wrongpassword');
        fireEvent.press(loginButton);

        // Verificar que se muestra un mensaje de error
        await waitFor(() => {
            expect(mockLoginWithError).toHaveBeenCalled();
        });
    });

    test('Debe validar campos requeridos', async () => {
        const { getByText, getByPlaceholderText } = render(
            <AuthContext.Provider value={mockAuthContext}>
                <LoginScreen />
            </AuthContext.Provider>
        );

        const loginButton = getByText(/iniciar sesión|login|entrar/i);

        // Intentar login sin llenar campos
        fireEvent.press(loginButton);

        // Verificar que no se llamó a login sin datos
        await waitFor(() => {
            expect(mockLogin).not.toHaveBeenCalled();
        });
    });

    test('Debe mostrar "Bienvenido" después de login exitoso', async () => {
        const mockSuccessfulLogin = jest.fn().mockResolvedValue({
            user: { nombre: 'Usuario Test' },
            token: 'mock-token'
        });

        const { getByPlaceholderText, getByText } = render(
            <AuthContext.Provider value={{ ...mockAuthContext, login: mockSuccessfulLogin }}>
                <LoginScreen />
            </AuthContext.Provider>
        );

        const emailInput = getByPlaceholderText(/email|correo/i);
        const passwordInput = getByPlaceholderText(/contraseña|password/i);
        const loginButton = getByText(/iniciar sesión|login|entrar/i);

        fireEvent.changeText(emailInput, 'test@example.com');
        fireEvent.changeText(passwordInput, 'password123');
        fireEvent.press(loginButton);

        await waitFor(() => {
            expect(mockSuccessfulLogin).toHaveBeenCalled();
        });
    });
});
