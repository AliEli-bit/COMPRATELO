# Selector de Ubicación en el Mapa - Implementación

## 🎯 Funcionalidad Implementada

El usuario ahora puede seleccionar su ubicación de entrega en un mapa interactivo **antes de realizar el pago**.

## 📋 Flujo de Usuario

### 1. Agregar Productos al Carrito
Usuario navega y agrega productos al carrito normalmente.

### 2. Iniciar Checkout
Al hacer clic en "Pagar", se abre el proceso de checkout.

### 3. **NUEVO: Seleccionar Ubicación en el Mapa** 🗺️
**Antes del pago**, aparece un mapa interactivo donde el usuario puede:

#### Opción A: Usar Ubicación Actual (GPS)
- Hacer clic en "Usar Mi Ubicación Actual"
- El navegador solicita permiso para acceder a la ubicación
- El mapa se centra automáticamente en la ubicación del usuario
- Se muestra la dirección aproximada

#### Opción B: Seleccionar Manualmente
- Hacer clic en cualquier punto del mapa
- Se coloca un marcador en esa ubicación
- Se obtiene automáticamente la dirección aproximada usando geocodificación inversa

### 4. Confirmar Ubicación
- Revisar la dirección mostrada
- Hacer clic en "Confirmar Ubicación"
- Opción de "Cambiar" si no es correcta

### 5. Proceder al Pago
- Después de confirmar la ubicación, se muestra el formulario de pago
- La ubicación seleccionada se muestra en un banner verde
- Opción de cambiar la ubicación en cualquier momento

### 6. Completar Pago
- Ingresar datos de tarjeta
- Confirmar compra
- La orden se crea con las coordenadas GPS exactas

## 🔧 Componentes Creados

### 1. `UbicacionSelector.jsx`
**Ubicación:** `ecommerce/src/components/checkout/UbicacionSelector.jsx`

**Características:**
- ✅ Mapa interactivo con Leaflet
- ✅ Botón "Usar Mi Ubicación Actual" con GPS
- ✅ Clic en el mapa para seleccionar ubicación
- ✅ Geocodificación inversa (coordenadas → dirección)
- ✅ Marcador visual en el mapa
- ✅ Diseño responsive y moderno
- ✅ Validación de ubicación seleccionada

**Tecnologías:**
- React Leaflet 4.2.1
- OpenStreetMap (tiles gratuitos)
- Nominatim API (geocodificación gratuita)
- Geolocation API del navegador

### 2. `StripeCheckout.jsx` (Modificado)
**Cambios realizados:**
- ✅ Importación de `UbicacionSelector`
- ✅ Nuevo estado: `step = 'ubicacion'` (antes era solo 'payment')
- ✅ Estado para ubicación seleccionada
- ✅ Función `handleUbicacionSeleccionada()`
- ✅ Renderización condicional del selector
- ✅ Banner de ubicación seleccionada
- ✅ Botón para cambiar ubicación

## 📊 Datos Guardados en la Orden

Cuando el usuario confirma la compra, se guardan:

```javascript
{
  direccionEnvio: {
    calle: "Dirección obtenida del mapa",
    ciudad: "Ciudad",
    estado: "Estado",
    codigoPostal: "00000",
    coordenadas: {
      type: "Point",
      coordinates: [latitud, longitud] // Coordenadas GPS exactas
    }
  },
  datosContacto: {
    nombre: "Nombre del usuario",
    email: "email@usuario.com",
    telefono: "1234567890"
  }
}
```

## 🗺️ Integración con Vista del Proveedor

El proveedor puede:
1. Ver los detalles de la orden
2. Ver la dirección de entrega
3. **Hacer clic en "Abrir en Google Maps (Navegar)"**
4. Google Maps se abre con la ruta desde su ubicación hasta las coordenadas exactas del cliente

## 🎨 Diseño y UX

### Selector de Ubicación
- **Modal a pantalla completa** con mapa grande
- **Instrucciones claras** flotantes en el mapa
- **Botón destacado** para usar ubicación actual
- **Feedback visual** inmediato al seleccionar
- **Dirección legible** mostrada debajo del mapa
- **Botones de acción** claros: Cancelar / Confirmar

### Formulario de Pago
- **Banner verde** mostrando ubicación seleccionada
- **Icono de mapa** para identificación visual
- **Botón "Cambiar"** para volver al mapa
- **Integración fluida** con el flujo de pago existente

## 🔐 Privacidad y Permisos

### Ubicación GPS
- **Requiere permiso del usuario** (el navegador lo solicita)
- **Opcional** - el usuario puede seleccionar manualmente
- **No se guarda** hasta que el usuario confirma la compra

### Datos Almacenados
- Solo se guardan las coordenadas cuando se completa el pago
- La dirección es aproximada (obtenida de Nominatim)
- El usuario puede ver exactamente qué se guardará

## 🚀 Ventajas

### Para el Cliente
✅ Control total sobre la ubicación de entrega
✅ Precisión GPS exacta
✅ No necesita escribir dirección manualmente
✅ Puede usar su ubicación actual con un clic
✅ Visualización clara en el mapa

### Para la Tienda
✅ Coordenadas GPS exactas para navegación
✅ Reduce errores de dirección
✅ Integración directa con Google Maps
✅ Mejor planificación de rutas de entrega
✅ Menos llamadas para confirmar direcciones

## 📱 Compatibilidad

- ✅ Desktop (Chrome, Firefox, Safari, Edge)
- ✅ Mobile (iOS Safari, Android Chrome)
- ✅ Tablets
- ✅ Funciona sin GPS (selección manual)

## 🔄 Flujo Técnico

```
1. Usuario hace clic en "Pagar"
   ↓
2. Se renderiza UbicacionSelector
   ↓
3. Usuario selecciona ubicación (GPS o manual)
   ↓
4. Se obtiene dirección con Nominatim API
   ↓
5. Usuario confirma ubicación
   ↓
6. handleUbicacionSeleccionada() actualiza datosEnvio
   ↓
7. step cambia a 'payment'
   ↓
8. Se muestra formulario de pago con ubicación
   ↓
9. Usuario completa pago
   ↓
10. Orden se crea con coordenadas exactas
```

## 🛠️ Mantenimiento

### APIs Utilizadas (Gratuitas)
- **OpenStreetMap Tiles**: Sin límite de uso
- **Nominatim**: Límite de 1 request/segundo (suficiente para uso normal)

### Consideraciones Futuras
- Agregar caché de direcciones
- Implementar búsqueda de direcciones por texto
- Agregar validación de zona de cobertura
- Mostrar radio de entrega de la tienda

## 📝 Notas Importantes

1. **Primera vez**: El usuario debe dar permiso para acceder a su ubicación
2. **Sin GPS**: Puede seleccionar manualmente en el mapa
3. **Precisión**: Depende del GPS del dispositivo y la señal
4. **Dirección**: Es aproximada, las coordenadas son exactas
5. **Cambios**: El usuario puede cambiar la ubicación antes de pagar
