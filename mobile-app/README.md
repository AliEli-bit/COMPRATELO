# CrediLink Mobile App - React Native (iOS)

Aplicación móvil de CrediLink para iOS, desarrollada con React Native y Expo.

## 🚀 Características

- ✅ Pantalla de Login con diseño moderno
- ✅ Pantalla de Registro de usuarios
- ✅ Autenticación con JWT
- ✅ Integración con API backend
- ✅ Diseño premium con gradientes y animaciones
- ✅ Almacenamiento seguro de tokens con AsyncStorage

## 📋 Requisitos Previos

- Node.js (v20.17.0 o superior)
- npm o yarn
- Expo CLI
- Xcode (para iOS)
- Servidor backend corriendo en `http://localhost:5003`

## 🛠️ Instalación

Las dependencias ya están instaladas. Si necesitas reinstalarlas:

```bash
cd mobile-app
npm install
```

## 🏃‍♂️ Ejecutar la Aplicación

### Opción 1: Expo Go (Recomendado para desarrollo)

1. Inicia el servidor de desarrollo:
```bash
npm start
```

2. Escanea el código QR con la app Expo Go en tu iPhone

### Opción 2: Simulador de iOS

```bash
npm run ios
```

### Opción 3: Dispositivo físico iOS

```bash
npm run ios --device
```

## 📱 Estructura del Proyecto

```
mobile-app/
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js       # Pantalla de inicio de sesión
│   │   ├── RegisterScreen.js    # Pantalla de registro
│   │   └── HomeScreen.js        # Pantalla principal (después del login)
│   └── services/
│       ├── api.js               # Configuración de Axios
│       └── authService.js       # Servicios de autenticación
├── App.js                       # Punto de entrada principal
└── package.json
```

## 🔧 Configuración

### Cambiar la URL del Backend

Edita el archivo `src/services/api.js`:

```javascript
const api = axios.create({
  baseURL: 'TU_URL_AQUI', // Cambia esto a tu URL de producción
  headers: {
    'Content-Type': 'application/json',
  },
});
```

Para desarrollo local, asegúrate de que el servidor backend esté corriendo en `http://localhost:5003`.

**Nota para iOS**: Si estás usando un dispositivo físico, necesitarás usar la IP local de tu computadora en lugar de `localhost`. Por ejemplo:
```javascript
baseURL: 'http://192.168.1.100:5003/api'
```

## 🎨 Diseño

La aplicación utiliza un diseño moderno con:
- **Gradientes oscuros** (negro y gris)
- **Tipografía clara** y legible
- **Iconos emoji** para mejor UX
- **Animaciones suaves** en transiciones
- **Sombras y efectos** premium

## 🔐 Autenticación

La app maneja la autenticación de la siguiente manera:

1. **Login**: El usuario ingresa email y contraseña
2. **Token JWT**: Se recibe del backend y se guarda en AsyncStorage
3. **Navegación automática**: Redirige a Home al autenticarse
4. **Interceptores**: Añaden el token a todas las peticiones
5. **Logout**: Limpia el token y regresa al Login

## 📝 Endpoints de API Utilizados

- `POST /api/usuarios/login` - Iniciar sesión
- `POST /api/usuarios/registro` - Registrar nuevo usuario

## 🐛 Solución de Problemas

### Error de conexión con el servidor

Si ves errores de conexión:

1. Verifica que el servidor backend esté corriendo
2. Si usas un dispositivo físico, usa la IP local en lugar de localhost
3. Asegúrate de que el firewall permita conexiones

### La app no se actualiza

```bash
# Limpia la caché de Expo
npm start -- --clear
```

### Problemas con dependencias

```bash
# Reinstala las dependencias
rm -rf node_modules
npm install
```

## 📦 Dependencias Principales

- **React Native**: Framework móvil
- **Expo**: Herramientas de desarrollo
- **React Navigation**: Navegación entre pantallas
- **Axios**: Cliente HTTP
- **AsyncStorage**: Almacenamiento local
- **Expo Linear Gradient**: Gradientes

## 🚧 Próximas Funcionalidades

- [ ] Pantalla de productos
- [ ] Carrito de compras
- [ ] Solicitud de microcréditos
- [ ] Gestión de pagos
- [ ] Historial de transacciones
- [ ] Perfil de usuario

## 👨‍💻 Desarrollo

Para agregar nuevas pantallas:

1. Crea el componente en `src/screens/`
2. Importa en `App.js`
3. Añade a la navegación

## 📄 Licencia

Este proyecto es parte del sistema CrediLink.

---

**Desarrollado con ❤️ para CrediLink**
