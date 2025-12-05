# Flujo de Estados de Orden - CrediLink

## Resumen del Flujo de Compra y Liberación de Pagos

### 1️⃣ Cliente Realiza la Compra
**Archivo:** `server/controllers/carrito.controller.js` → función `confirmarPago`

Cuando el cliente completa el pago (ya sea con Stripe o crédito):
- ✅ `estadoPago` → `'completado'`
- ⏳ `estadoEnvio` → `'pendiente'`

**Significado:**
- El cliente ya pagó su parte (30% si usa financiamiento, 100% si paga completo)
- La orden está esperando que el administrador libere el pago a la tienda

---

### 2️⃣ Administrador Libera el Pago a la Tienda
**Archivo:** `server/controllers/orden.controller.js` → función `liberarPagoOrden`

Cuando el administrador libera el pago:
- ✅ `estadoPago` → `'completado'` (se mantiene)
- 📦 `estadoEnvio` → `'procesando'` (CAMBIO IMPORTANTE)
- 💰 Se transfiere el dinero a la wallet de la tienda
- 📊 Se registra el egreso en Tesorería

**Código relevante (línea 526):**
```javascript
orden.estadoEnvio = 'procesando'; // Cambiar a 'procesando' para notificar a la tienda
```

**Significado:**
- El dinero ya está en la wallet de la tienda
- La tienda puede proceder a preparar y despachar el pedido
- El estado 'procesando' es la señal para que la tienda actúe

---

### 3️⃣ Tienda Actualiza el Estado de Envío
**Archivo:** `server/controllers/orden.controller.js` → función `actualizarEstadoEnvioOrden`

La tienda puede actualizar el estado según el progreso:
- 📦 `'procesando'` → Preparando el pedido
- 🚚 `'enviado'` → Pedido en camino
- ✅ `'entregado'` → Pedido entregado al cliente
- ❌ `'cancelado'` → Pedido cancelado

---

## Estados Disponibles

### Estados de Pago (`estadoPago`)
- `'pendiente'` - Pago no completado
- `'procesando'` - Pago en proceso
- `'completado'` - Pago exitoso
- `'fallido'` - Pago rechazado
- `'reembolsado'` - Pago devuelto

### Estados de Envío (`estadoEnvio`)
- `'pendiente'` - Esperando liberación de pago
- `'procesando'` - Tienda puede preparar el envío (después de liberar pago)
- `'enviado'` - Pedido en tránsito
- `'entregado'` - Pedido recibido por el cliente
- `'cancelado'` - Pedido cancelado

---

## Flujo de Dinero

### Con Financiamiento (70/30)
1. **Cliente paga 30%** → Stripe → Tesorería Admin
2. **Sistema descuenta 70%** → Wallet del Cliente
3. **Admin libera pago** → Tesorería Admin → Wallet de Tienda
4. **Cliente paga cuotas** → Stripe → Wallet del Cliente (recupera crédito)

### Sin Financiamiento (100%)
1. **Cliente paga 100%** → Stripe → Tesorería Admin
2. **Admin libera pago** → Tesorería Admin → Wallet de Tienda

---

## Implementación Actual

✅ **IMPLEMENTADO CORRECTAMENTE**

El cambio de estado a `'procesando'` cuando el administrador libera el pago está funcionando correctamente en el código actual (línea 526 de `orden.controller.js`).

**Logs mejorados:**
- Se agregaron logs más descriptivos para indicar el cambio de estado
- El mensaje de respuesta ahora incluye una notificación clara
- Se indica explícitamente que la tienda puede proceder con el despacho
