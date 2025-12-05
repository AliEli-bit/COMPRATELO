# 📱 Cómo Ejecutar CrediLink en tu iPhone 16 Pro Max

## ✅ Método Más Fácil: Usar Expo Go

### Paso 1: Descargar Expo Go
1. Abre la **App Store** en tu iPhone 16 Pro Max
2. Busca **"Expo Go"**
3. Descarga e instala la app (es gratis)

### Paso 2: Configurar la URL del Backend
Como vas a usar tu iPhone físico, necesitas cambiar la URL del backend para usar la IP de tu Mac:

**Edita el archivo:** `src/config/config.js`

```javascript
export const config = {
  // Cambia esto por la IP de tu Mac
  API_URL: 'http://TU_IP_AQUI:5003/api',  // Por ejemplo: 'http://10.26.9.254:5003/api'
  API_TIMEOUT: 10000,
  APP_NAME: 'CrediLink',
  APP_VERSION: '1.0.0',
};
```

**¿Cómo obtener la IP de tu Mac?**
Ejecuta en la terminal:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}'
```

O ve a: **Preferencias del Sistema → Red** y verás tu IP local.

### Paso 3: Asegúrate de que el servidor esté corriendo
```bash
cd /Users/macbookpro/Desktop/equipo3/server
npm run dev
```

### Paso 4: Inicia la app móvil
```bash
cd /Users/macbookpro/Desktop/equipo3/mobile-app
npm start
```

### Paso 5: Escanear el código QR
1. Verás un código QR en la terminal
2. Abre **Expo Go** en tu iPhone
3. Toca **"Scan QR Code"**
4. Apunta la cámara al código QR en tu pantalla
5. ¡La app se cargará automáticamente!

## 🔍 Verificación

- ✅ Tu Mac y tu iPhone deben estar en la **misma red WiFi**
- ✅ El servidor backend debe estar corriendo en el puerto 5003
- ✅ La URL en `config.js` debe usar la IP de tu Mac, NO localhost

## 🐛 Si tienes problemas

### "No se puede conectar"
- Verifica que ambos dispositivos estén en la misma WiFi
- Desactiva el firewall de tu Mac temporalmente
- Asegúrate de que la IP en `config.js` sea correcta

### "Error de red al llamar API"
- Verifica que el servidor backend esté corriendo
- Prueba la URL en Safari de tu iPhone: `http://TU_IP:5003/api/usuarios/login`

## 📸 ¡Listo!

Una vez que escanees el QR, verás la pantalla de Login de CrediLink en tu iPhone 16 Pro Max con el diseño premium que creamos.

---

**Nota:** Si prefieres usar el simulador, necesitarás actualizar XCode a la última versión.
