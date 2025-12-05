# 🧪 Guía Rápida de Pruebas - COMPRATELO

## 🚀 Inicio Rápido

### Ejecutar TODAS las pruebas
```bash
./run-all-tests.sh all
```

### Ejecutar pruebas específicas
```bash
./run-all-tests.sh api      # Solo API
./run-all-tests.sh web      # Solo Web
./run-all-tests.sh mobile   # Solo Mobile
```

---

## 📦 Instalación de Dependencias

### API (Server)
```bash
cd server
npm install
```

### Web (Client)
```bash
cd client
npm install
npx playwright install  # Instalar navegadores
```

### Mobile
```bash
cd mobile-app
npm install
```

---

## 🧪 Ejecutar Pruebas Manualmente

### API Tests
```bash
cd server

# Ejecutar todas las pruebas
npm test

# Modo watch (desarrollo)
npm run test:watch

# Con cobertura
npm run test:coverage

# Ejecutar un archivo específico
npm test -- auth.spec.js
```

### Web E2E Tests
```bash
cd client

# Ejecutar todas las pruebas E2E
npm test

# Modo UI (interfaz visual)
npm run test:ui

# Con navegador visible
npm run test:headed

# Ejecutar un archivo específico
npx playwright test login.spec.js
```

### Mobile Tests
```bash
cd mobile-app

# Ejecutar todas las pruebas
npm test

# Modo watch
npm run test:watch

# Con cobertura
npm run test:coverage

# Ejecutar un archivo específico
npm test -- authentication.test.js
```

---

## 📊 Ver Reportes

### API
```bash
cd server
open coverage/lcov-report/index.html
```

### Web
```bash
cd client
npx playwright show-report
```

### Mobile
```bash
cd mobile-app
open coverage/lcov-report/index.html
```

---

## 🔧 Configuración de Variables de Entorno

### Server (.env)
```env
MONGODB_URI=mongodb://localhost:27017/compratelo_test
JWT_SECRET=your-test-secret-key
NODE_ENV=test
STRIPE_SECRET_KEY=sk_test_your_key
```

---

## 📝 Estructura de Pruebas

```
server/__tests__/
├── auth.spec.js       # Autenticación
├── users.spec.js      # Usuarios
├── products.spec.js   # Productos
├── orders.spec.js     # Órdenes
├── wallet.spec.js     # Wallet
└── stripe.spec.js     # Pagos Stripe

client/e2e/
├── login.spec.js      # Login y autenticación
├── dashboard.spec.js  # Dashboard
├── products.spec.js   # Gestión de productos
└── orders.spec.js     # Gestión de órdenes

mobile-app/__tests__/
├── authentication.test.js  # Autenticación móvil
├── welcome.test.js         # Pantalla de bienvenida
└── navigation.test.js      # Navegación
```

---

## 🐛 Debugging

### API
```bash
# Ejecutar con debugger
node --inspect-brk node_modules/.bin/jest --runInBand

# Verbose mode
npm test -- --verbose
```

### Web
```bash
# Debug mode
npx playwright test --debug

# Headed mode (ver navegador)
npx playwright test --headed

# Slow motion
npx playwright test --headed --slow-mo=1000
```

### Mobile
```bash
# Verbose
npm test -- --verbose

# Solo un test
npm test -- -t "nombre del test"
```

---

## ✅ Checklist Pre-Commit

Antes de hacer commit, asegúrate de:

- [ ] Todas las pruebas pasan (`./run-all-tests.sh all`)
- [ ] No hay errores de linting
- [ ] La cobertura cumple los mínimos (>70%)
- [ ] Has agregado pruebas para nuevo código
- [ ] Has actualizado la documentación si es necesario

---

## 🔄 GitHub Actions

Las pruebas se ejecutan automáticamente en GitHub Actions cuando:

1. Haces **push** a `main` o `develop`
2. Abres un **Pull Request**
3. Modificas archivos en:
   - `server/**` → Ejecuta API tests
   - `client/**` → Ejecuta Web tests
   - `mobile-app/**` → Ejecuta Mobile tests

Ver resultados en: **GitHub → Actions**

---

## 📚 Recursos

- [Jest Docs](https://jestjs.io/)
- [Playwright Docs](https://playwright.dev/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Documentación Completa](./TESTING_DOCUMENTATION.md)

---

## 🆘 Problemas Comunes

### Error: MongoDB connection failed
```bash
# Asegúrate de que MongoDB esté corriendo
brew services start mongodb-community
```

### Error: Playwright browsers not installed
```bash
cd client
npx playwright install
```

### Error: Module not found
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

---

## 💡 Tips

1. **Usa `test:watch`** durante desarrollo para feedback instantáneo
2. **Ejecuta solo las pruebas relevantes** para ahorrar tiempo
3. **Revisa los reportes de cobertura** para encontrar código sin probar
4. **Usa `--headed`** en Playwright para ver qué está pasando
5. **Actualiza snapshots** con `-u` cuando sea necesario

---

**¿Preguntas?** Consulta la [documentación completa](./TESTING_DOCUMENTATION.md)
