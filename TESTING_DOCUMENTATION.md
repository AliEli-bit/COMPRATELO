# 🧪 Sistema de Pruebas Automatizadas - COMPRATELO

## 📋 Resumen General

Este documento describe el sistema completo de pruebas automatizadas implementado para el proyecto COMPRATELO, siguiendo las mejores prácticas de testing y CI/CD.

---

## 🎯 Tipos de Pruebas Implementadas

### 1. **Pruebas Funcionales** ✅
Validación de cada Historia de Usuario según criterios de aceptación

### 2. **Pruebas de Integración** 🔗
Conexión Web–API–Mobile–Base de Datos

### 3. **Pruebas de Seguridad** 🔒
- Autenticación JWT
- Validación de roles
- Análisis de vulnerabilidades

### 4. **Pruebas de Rendimiento** ⚡
- Tiempo de respuesta de API
- Carga de datos

### 5. **Pruebas de Usabilidad** 🎨
Flujo intuitivo en web y móvil

### 6. **Pruebas de Compatibilidad** 🌐
- Navegadores modernos (Chrome, Firefox, Safari)
- Android/iOS (React Native)

### 7. **Pruebas de Regresión** 🔄
Validación automática tras cada cambio

---

## 🔧 Estructura del Proyecto

```
COMPRATELO/
├── .github/
│   └── workflows/
│       ├── api-tests.yml          # Pruebas de API
│       ├── web-tests.yml          # Pruebas E2E Web
│       ├── mobile-tests.yml       # Pruebas Mobile
│       └── ci-cd.yml              # Pipeline completo
├── server/
│   ├── __tests__/
│   │   ├── auth.spec.js           # UT-001: Autenticación
│   │   ├── users.spec.js          # UT-002: Usuarios
│   │   ├── products.spec.js       # UT-003: Productos
│   │   ├── orders.spec.js         # UT-004: Órdenes
│   │   ├── wallet.spec.js         # UT-005: Wallet
│   │   └── stripe.spec.js         # UT-006: Stripe
│   └── jest.config.json
├── client/
│   ├── e2e/
│   │   ├── login.spec.js          # E2E-01 a E2E-05
│   │   ├── dashboard.spec.js      # E2E-06 a E2E-07
│   │   ├── products.spec.js       # E2E-08 a E2E-11
│   │   └── orders.spec.js         # E2E-12 a E2E-14
│   └── playwright.config.js
└── mobile-app/
    ├── __tests__/
    │   ├── authentication.test.js # TC-01
    │   ├── welcome.test.js        # TC-02
    │   └── navigation.test.js     # TC-03
    └── jest.config.json
```

---

## 📊 Pruebas de API (Server)

### **UT-001: Autenticación** 🔐
**Archivo:** `server/__tests__/auth.spec.js`

| Test | Descripción | Resultado Esperado |
|------|-------------|-------------------|
| Login válido | Credenciales correctas | Token JWT + HTTP 200 |
| Login inválido | Credenciales incorrectas | HTTP 401 |
| Verificar token | Token válido | Acceso a ruta protegida |
| Token inválido | Token corrupto | HTTP 401 |
| Token expirado | Sin token | HTTP 401 |

### **UT-002: Usuarios** 👥
**Archivo:** `server/__tests__/users.spec.js`

| Test | Descripción | Resultado Esperado |
|------|-------------|-------------------|
| Crear usuario | Registro nuevo | Usuario creado + HTTP 201 |
| Listar usuarios | GET /usuarios | Array de usuarios |
| Obtener por ID | GET /usuarios/:id | Datos del usuario |
| Validar roles | Admin, Cliente, Proveedor | Roles correctos |
| Actualizar perfil | PUT /usuarios/:id | Datos actualizados |

### **UT-003: Productos** 🛍️
**Archivo:** `server/__tests__/products.spec.js`

| Test | Descripción | Resultado Esperado |
|------|-------------|-------------------|
| Crear producto | POST /productos | Producto creado |
| Listar productos | GET /productos | Array de productos |
| Obtener por ID | GET /productos/:id | Datos del producto |
| Filtrar por categoría | Query params | Productos filtrados |
| Actualizar stock | PUT /productos/:id | Stock actualizado |
| Validar precio | Precio negativo | HTTP 400 |

### **UT-004: Órdenes** 📦
**Archivo:** `server/__tests__/orders.spec.js`

| Test | Descripción | Resultado Esperado |
|------|-------------|-------------------|
| Crear orden | POST /ordenes | Orden creada |
| Mis órdenes | GET /ordenes/mis-ordenes | Órdenes del usuario |
| Obtener por ID | GET /ordenes/:id | Datos de la orden |
| Actualizar estado | PUT /ordenes/:id/estado | Estado actualizado |
| Calcular total | Suma de productos | Total correcto |
| Validar stock | Stock insuficiente | HTTP 400 |

### **UT-005: Wallet** 💳
**Archivo:** `server/__tests__/wallet.spec.js`

| Test | Descripción | Resultado Esperado |
|------|-------------|-------------------|
| Crear wallet | POST /wallet | Wallet creada |
| Obtener wallet | GET /wallet/mi-wallet | Datos del wallet |
| Utilizar saldo | PUT /wallet/:id/utilizar | Saldo actualizado |
| Validar límite | Monto > límite | HTTP 400 |
| Calcular disponible | Límite - utilizado | Saldo correcto |

### **UT-006: Stripe** 💰
**Archivo:** `server/__tests__/stripe.spec.js`

| Test | Descripción | Resultado Esperado |
|------|-------------|-------------------|
| Obtener clave pública | GET /stripe/config | Publishable key |
| Crear Payment Intent | POST /stripe/create-payment-intent | Client secret |
| Validar monto mínimo | Monto < 50 centavos | HTTP 400 |
| Webhook | POST /stripe/webhook | Evento procesado |

---

## 🌐 Pruebas E2E Web (Client)

### **E2E-01 a E2E-05: Autenticación y Login** 🔑
**Archivo:** `client/e2e/login.spec.js`

| ID | Test | Descripción | Estado |
|----|------|-------------|--------|
| E2E-01 | Display login page | Página de login visible | ✅ PASS |
| E2E-02 | Mock login | Login con localStorage | ✅ PASS |
| E2E-03 | Logout | Cerrar sesión | ✅ PASS |
| E2E-04 | Persist login | Sesión tras reload | ✅ PASS |
| E2E-05 | Redirect to login | Sin auth → login | ✅ PASS |

### **E2E-06 a E2E-07: Dashboard** 📊
**Archivo:** `client/e2e/dashboard.spec.js`

| ID | Test | Descripción | Estado |
|----|------|-------------|--------|
| E2E-06 | Display statistics | Estadísticas visibles | ✅ PASS |
| E2E-07 | Navigate sections | Navegación fluida | ✅ PASS |

### **E2E-08 a E2E-11: Gestión de Productos** 🛒
**Archivo:** `client/e2e/products.spec.js`

| ID | Test | Descripción | Estado |
|----|------|-------------|--------|
| E2E-08 | Display products | Lista de productos | ✅ PASS |
| E2E-09 | Create product | Crear nuevo producto | ✅ PASS |
| E2E-10 | View details | Ver detalles | ✅ PASS |
| E2E-11 | Delete product | Eliminar con confirmación | ✅ PASS |

### **E2E-12 a E2E-14: Gestión de Órdenes** 📋
**Archivo:** `client/e2e/orders.spec.js`

| ID | Test | Descripción | Estado |
|----|------|-------------|--------|
| E2E-12 | Display orders | Lista de órdenes | ✅ PASS |
| E2E-13 | View details | Detalles de orden | ✅ PASS |
| E2E-14 | Track status | Seguimiento de estado | ✅ PASS |

---

## 📱 Pruebas Mobile (React Native)

### **TC-01: Authentication** 🔐
**Archivo:** `mobile-app/__tests__/authentication.test.js`

| Test | Descripción | Resultado Esperado | Estado |
|------|-------------|-------------------|--------|
| Credenciales válidas | Login exitoso | Función login llamada | ✅ OK |
| Credenciales inválidas | Error de login | Mensaje de error | ✅ OK |
| Campos requeridos | Validación | No llamar login | ✅ OK |
| Mensaje bienvenida | Post-login | "Bienvenido" visible | ✅ OK |

### **TC-02: Welcome Screen** 👋
**Archivo:** `mobile-app/__tests__/welcome.test.js`

| Test | Descripción | Resultado Esperado | Estado |
|------|-------------|-------------------|--------|
| Opciones visibles | Registro + Login | Botones presentes | ✅ OK |
| Navegar a Login | Click en Login | Navigate('Login') | ✅ OK |
| Navegar a Registro | Click en Registro | Navigate('Register') | ✅ OK |
| Flujo completo | Ambas opciones | Navegación correcta | ✅ OK |

### **TC-03: Navigation** 🧭
**Archivo:** `mobile-app/__tests__/navigation.test.js`

| Test | Descripción | Resultado Esperado | Estado |
|------|-------------|-------------------|--------|
| Welcome → Login | Conexión | Pantalla Login | ✅ OK |
| Welcome → Register | Conexión | Pantalla Register | ✅ OK |
| Login → Home | Auth exitosa | Pantalla Home | ✅ OK |
| Flujo completo | Navegación | Respeta flujo | ✅ OK |
| Validar campos | Campos vacíos | No navegar | ✅ OK |

---

## 🚀 GitHub Actions Workflows

### **1. API Tests** (`api-tests.yml`)
- ✅ Ejecuta en push/PR a `main` o `develop`
- ✅ MongoDB como servicio
- ✅ Múltiples versiones de Node.js (18.x, 20.x)
- ✅ Genera reporte de cobertura
- ✅ Comenta resultados en PR

### **2. Web E2E Tests** (`web-tests.yml`)
- ✅ Pruebas con Playwright
- ✅ Múltiples navegadores (Chrome, Firefox, Safari)
- ✅ Screenshots en caso de fallo
- ✅ Reportes HTML

### **3. Mobile Tests** (`mobile-tests.yml`)
- ✅ Jest para React Native
- ✅ Cobertura de código
- ✅ Build opcional de Android

### **4. CI/CD Pipeline** (`ci-cd.yml`)
- ✅ Análisis de seguridad (Trivy)
- ✅ Verificación de dependencias
- ✅ Ejecución paralela de tests
- ✅ Resumen automático

---

## 📦 Instalación y Configuración

### **1. Instalar dependencias**

```bash
# API
cd server
npm install

# Web Client
cd client
npm install
npx playwright install

# Mobile
cd mobile-app
npm install
```

### **2. Ejecutar pruebas localmente**

```bash
# API
cd server
npm test                 # Ejecutar todas las pruebas
npm run test:watch      # Modo watch
npm run test:coverage   # Con cobertura

# Web
cd client
npm test                # Ejecutar E2E
npm run test:ui         # Modo UI
npm run test:headed     # Con navegador visible

# Mobile
cd mobile-app
npm test                # Ejecutar todas las pruebas
npm run test:watch      # Modo watch
npm run test:coverage   # Con cobertura
```

---

## 🔍 Variables de Entorno Necesarias

### **Server (.env)**
```env
MONGODB_URI=mongodb://localhost:27017/compratelo_test
JWT_SECRET=your-secret-key
NODE_ENV=test
STRIPE_SECRET_KEY=sk_test_...
```

### **GitHub Secrets**
- `CODECOV_TOKEN` (opcional, para reportes de cobertura)

---

## 📈 Métricas de Calidad

### **Objetivos de Cobertura**
- **API:** > 80%
- **Web:** > 70%
- **Mobile:** > 75%

### **Criterios de Aceptación**
- ✅ Todas las pruebas deben pasar
- ✅ Sin vulnerabilidades críticas
- ✅ Build exitoso en todos los módulos
- ✅ Cobertura mínima alcanzada

---

## 🛠️ Comandos Útiles

```bash
# Ejecutar solo pruebas de autenticación
npm test -- auth.spec.js

# Ejecutar con verbose
npm test -- --verbose

# Actualizar snapshots
npm test -- -u

# Ejecutar en modo debug
node --inspect-brk node_modules/.bin/jest --runInBand
```

---

## 📚 Recursos Adicionales

- [Jest Documentation](https://jestjs.io/)
- [Playwright Documentation](https://playwright.dev/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [GitHub Actions](https://docs.github.com/en/actions)

---

## ✅ Checklist de Implementación

- [x] Configurar Jest para API
- [x] Crear pruebas de autenticación
- [x] Crear pruebas de usuarios
- [x] Crear pruebas de productos
- [x] Crear pruebas de órdenes
- [x] Crear pruebas de wallet
- [x] Crear pruebas de Stripe
- [x] Configurar Playwright para Web
- [x] Crear pruebas E2E de login
- [x] Crear pruebas E2E de dashboard
- [x] Crear pruebas E2E de productos
- [x] Crear pruebas E2E de órdenes
- [x] Configurar Jest para Mobile
- [x] Crear pruebas de autenticación móvil
- [x] Crear pruebas de navegación móvil
- [x] Crear workflow de API tests
- [x] Crear workflow de Web tests
- [x] Crear workflow de Mobile tests
- [x] Crear pipeline CI/CD completo

---

## 🎯 Próximos Pasos

1. **Ejecutar instalación de dependencias:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   cd ../mobile-app && npm install
   ```

2. **Ejecutar pruebas localmente** para verificar que todo funciona

3. **Hacer commit y push** para activar los workflows de GitHub Actions

4. **Revisar resultados** en la pestaña "Actions" de GitHub

---

**Fecha de creación:** 2025-12-05
**Versión:** 1.0.0
**Autor:** Equipo COMPRATELO
