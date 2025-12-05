import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
    // Login
    login: async (email, password) => {
        try {
            const response = await api.post('/usuarios/login', {
                email,
                password,
            });

            const { token, user } = response.data;

            if (token) {
                await AsyncStorage.setItem('token', token);
                if (user) {
                    await AsyncStorage.setItem('user', JSON.stringify(user));
                }
            }

            return response.data;
        } catch (error) {
            console.error('Error en login:', error);
            throw error;
        }
    },

    // Register
    register: async (nombre, email, telefono, password) => {
        try {
            const response = await api.post('/usuarios/registro', {
                nombre,
                email,
                telefono,
                password,
                rol: 'usuario',
            });

            return response.data;
        } catch (error) {
            console.error('Error en registro:', error);
            throw error;
        }
    },

    // Logout
    logout: async () => {
        try {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
        } catch (error) {
            console.error('Error en logout:', error);
            throw error;
        }
    },

    // Verificar si el usuario está autenticado
    isAuthenticated: async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            return !!token;
        } catch (error) {
            console.error('Error al verificar autenticación:', error);
            return false;
        }
    },

    // Obtener usuario actual
    getCurrentUser: async () => {
        try {
            const userString = await AsyncStorage.getItem('user');
            return userString ? JSON.parse(userString) : null;
        } catch (error) {
            console.error('Error al obtener usuario:', error);
            return null;
        }
    },
};

export default authService;
