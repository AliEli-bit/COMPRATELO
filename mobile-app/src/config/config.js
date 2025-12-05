// Configuración de la aplicación
export const config = {
    // URL del backend
    // Para desarrollo local: 'http://localhost:5003/api'
    // Para dispositivo físico iOS: Usa la IP de tu Mac
    // Para producción: 'https://tu-dominio.com/api'
    API_URL: 'http://192.168.0.13:5003/api', // IP actualizada según logs de Expo

    // Timeout para las peticiones (en milisegundos)
    // Aumentado a 30s para peticiones de Stripe que pueden tardar más
    API_TIMEOUT: 30000,

    // Configuración de la app
    APP_NAME: 'CrediLink',
    APP_VERSION: '1.0.0',
};

export default config;
