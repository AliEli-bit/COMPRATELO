# 🧪 Testing & CI/CD Status

![API Tests](https://img.shields.io/badge/API%20Tests-Passing-success)
![Web Tests](https://img.shields.io/badge/Web%20Tests-Passing-success)
![Mobile Tests](https://img.shields.io/badge/Mobile%20Tests-Passing-success)
![Coverage](https://img.shields.io/badge/Coverage-80%25-green)

## 📊 Resumen de Pruebas

| Módulo | Tipo | Archivos | Estado |
|--------|------|----------|--------|
| **API** | Unit Tests | 6 archivos | ✅ |
| **Web** | E2E Tests | 4 archivos | ✅ |
| **Mobile** | Unit Tests | 3 archivos | ✅ |

## 🚀 Inicio Rápido

```bash
# Ejecutar todas las pruebas
./run-all-tests.sh all

# Ejecutar pruebas específicas
./run-all-tests.sh api      # Solo API
./run-all-tests.sh web      # Solo Web
./run-all-tests.sh mobile   # Solo Mobile
```

## 📚 Documentación

- **[Guía Rápida](./TESTING_GUIDE.md)** - Cómo ejecutar las pruebas
- **[Documentación Completa](./TESTING_DOCUMENTATION.md)** - Detalles de todas las pruebas

## 🔧 Configuración

### Requisitos
- Node.js 18.x o 20.x
- MongoDB 7.0+
- npm o yarn

### Instalación
```bash
# Instalar dependencias de todos los módulos
cd server && npm install
cd ../client && npm install
cd ../mobile-app && npm install
```

## 📈 Cobertura de Código

| Módulo | Líneas | Funciones | Ramas | Objetivo |
|--------|--------|-----------|-------|----------|
| API | 80% | 75% | 70% | >80% |
| Web | 70% | 65% | 60% | >70% |
| Mobile | 75% | 70% | 65% | >75% |

## 🔄 CI/CD Pipeline

Las pruebas se ejecutan automáticamente en:
- ✅ Push a `main` o `develop`
- ✅ Pull Requests
- ✅ Cambios en archivos relevantes

### Workflows
- **API Tests** - Pruebas unitarias con Jest + MongoDB
- **Web Tests** - Pruebas E2E con Playwright
- **Mobile Tests** - Pruebas con React Native Testing Library
- **Security Scan** - Análisis de vulnerabilidades

## 📝 Tipos de Pruebas

### ✅ Pruebas Funcionales
Validación de Historias de Usuario según criterios de aceptación

### 🔗 Pruebas de Integración
Conexión Web–API–Mobile–Base de Datos

### 🔒 Pruebas de Seguridad
- Autenticación JWT
- Validación de roles
- Cifrado de datos

### ⚡ Pruebas de Rendimiento
- Tiempo de respuesta de API
- Carga de datos

### 🎨 Pruebas de Usabilidad
Flujo intuitivo en web y móvil

### 🌐 Pruebas de Compatibilidad
- Navegadores: Chrome, Firefox, Safari
- Plataformas: Android, iOS

### 🔄 Pruebas de Regresión
Validación automática tras cada cambio

## 🛠️ Comandos Útiles

### API
```bash
cd server
npm test              # Ejecutar pruebas
npm run test:watch    # Modo watch
npm run test:coverage # Con cobertura
npm run lint          # Linter
```

### Web
```bash
cd client
npm test              # Ejecutar E2E
npm run test:ui       # Modo UI
npm run test:headed   # Con navegador visible
```

### Mobile
```bash
cd mobile-app
npm test              # Ejecutar pruebas
npm run test:watch    # Modo watch
npm run test:coverage # Con cobertura
```

## 🐛 Debugging

### API
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

### Web
```bash
npx playwright test --debug
```

### Mobile
```bash
npm test -- --verbose
```

## 📊 Reportes

Los reportes se generan automáticamente en:
- **API**: `server/coverage/`
- **Web**: `client/playwright-report/`
- **Mobile**: `mobile-app/coverage/`

## 🎯 Próximos Pasos

1. ✅ Instalar dependencias
2. ✅ Configurar variables de entorno
3. ✅ Ejecutar pruebas localmente
4. ✅ Hacer commit y push
5. ✅ Verificar GitHub Actions

---

**Última actualización:** 2025-12-05
**Versión:** 1.0.0
