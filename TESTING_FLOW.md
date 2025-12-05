# 🔄 Flujo de Testing - COMPRATELO

## Diagrama de Flujo CI/CD

```
┌─────────────────────────────────────────────────────────────────┐
│                      DESARROLLADOR                               │
│                                                                  │
│  1. Escribe código                                              │
│  2. Escribe pruebas                                             │
│  3. Ejecuta tests localmente                                    │
│     └─> ./run-all-tests.sh all                                 │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GIT COMMIT & PUSH                            │
│                                                                  │
│  git add .                                                      │
│  git commit -m "feat: nueva funcionalidad"                     │
│  git push origin develop                                       │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                   GITHUB ACTIONS TRIGGER                        │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  API Tests   │  │  Web Tests   │  │ Mobile Tests │         │
│  │              │  │              │  │              │         │
│  │  • Jest      │  │  • Playwright│  │  • Jest      │         │
│  │  • Supertest │  │  • Chrome    │  │  • RN Tests  │         │
│  │  • MongoDB   │  │  • Firefox   │  │              │         │
│  │              │  │  • Safari    │  │              │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                  │                  │                 │
│         └──────────────────┼──────────────────┘                 │
│                            ▼                                     │
│                   ┌─────────────────┐                          │
│                   │  Security Scan  │                          │
│                   │                 │                          │
│                   │  • Trivy        │                          │
│                   │  • Audit        │                          │
│                   └────────┬────────┘                          │
└────────────────────────────┼─────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      RESULTADOS                                 │
│                                                                  │
│  ✅ Todos los tests pasan                                       │
│  ✅ Cobertura > 75%                                             │
│  ✅ Sin vulnerabilidades críticas                               │
│  ✅ Build exitoso                                               │
│                                                                  │
│  ┌──────────────────────────────────────────────────┐          │
│  │  Comentario automático en Pull Request:          │          │
│  │                                                   │          │
│  │  📊 Resultados de Pruebas                        │          │
│  │  ✅ API: 31/31 tests passing                     │          │
│  │  ✅ Web: 14/14 tests passing                     │          │
│  │  ✅ Mobile: 13/13 tests passing                  │          │
│  │  📈 Cobertura: 82%                               │          │
│  └──────────────────────────────────────────────────┘          │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    MERGE A MAIN                                 │
│                                                                  │
│  • Pull Request aprobado                                        │
│  • Todos los checks pasados                                     │
│  • Código revisado                                              │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT                                   │
│                                                                  │
│  • Build de producción                                          │
│  • Deploy automático (opcional)                                 │
│  • Monitoreo activo                                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Flujo de Pruebas por Módulo

### 🔷 API Tests (Server)

```
┌─────────────────────────────────────────────────────────────┐
│                    API TEST FLOW                            │
└─────────────────────────────────────────────────────────────┘

  Código modificado en server/
           │
           ▼
  ┌─────────────────┐
  │  npm test       │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────────────────────────┐
  │  Jest ejecuta:                      │
  │                                     │
  │  1. auth.spec.js                   │
  │     ├─ Login válido                │
  │     ├─ Login inválido              │
  │     ├─ Verificar token             │
  │     ├─ Token inválido              │
  │     └─ Token expirado              │
  │                                     │
  │  2. users.spec.js                  │
  │     ├─ Crear usuario               │
  │     ├─ Listar usuarios             │
  │     ├─ Obtener por ID              │
  │     ├─ Validar roles               │
  │     └─ Actualizar perfil           │
  │                                     │
  │  3. products.spec.js               │
  │  4. orders.spec.js                 │
  │  5. wallet.spec.js                 │
  │  6. stripe.spec.js                 │
  └────────┬────────────────────────────┘
           │
           ▼
  ┌─────────────────┐
  │  Generar        │
  │  Cobertura      │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────┐
  │  Reporte HTML   │
  │  coverage/      │
  └─────────────────┘
```

### 🔷 Web E2E Tests (Client)

```
┌─────────────────────────────────────────────────────────────┐
│                   WEB E2E TEST FLOW                         │
└─────────────────────────────────────────────────────────────┘

  Código modificado en client/
           │
           ▼
  ┌─────────────────┐
  │  npm test       │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────────────────────────┐
  │  Playwright ejecuta:                │
  │                                     │
  │  1. login.spec.js                  │
  │     ├─ Display login page          │
  │     ├─ Mock login                  │
  │     ├─ Logout                      │
  │     ├─ Persist login               │
  │     └─ Redirect to login           │
  │                                     │
  │  2. dashboard.spec.js              │
  │     ├─ Display statistics          │
  │     └─ Navigate sections           │
  │                                     │
  │  3. products.spec.js               │
  │  4. orders.spec.js                 │
  └────────┬────────────────────────────┘
           │
           ▼
  ┌─────────────────────────────────────┐
  │  Ejecuta en 3 navegadores:         │
  │  ├─ Chromium                       │
  │  ├─ Firefox                        │
  │  └─ WebKit (Safari)                │
  └────────┬────────────────────────────┘
           │
           ▼
  ┌─────────────────┐
  │  Screenshots    │
  │  (si falla)     │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────┐
  │  Reporte HTML   │
  │  playwright-    │
  │  report/        │
  └─────────────────┘
```

### 🔷 Mobile Tests

```
┌─────────────────────────────────────────────────────────────┐
│                  MOBILE TEST FLOW                           │
└─────────────────────────────────────────────────────────────┘

  Código modificado en mobile-app/
           │
           ▼
  ┌─────────────────┐
  │  npm test       │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────────────────────────┐
  │  Jest + RN Testing Library:        │
  │                                     │
  │  1. authentication.test.js         │
  │     ├─ Credenciales válidas        │
  │     ├─ Credenciales inválidas      │
  │     ├─ Campos requeridos           │
  │     └─ Mensaje bienvenida          │
  │                                     │
  │  2. welcome.test.js                │
  │     ├─ Opciones visibles           │
  │     ├─ Navegar a Login             │
  │     ├─ Navegar a Registro          │
  │     └─ Flujo completo              │
  │                                     │
  │  3. navigation.test.js             │
  └────────┬────────────────────────────┘
           │
           ▼
  ┌─────────────────┐
  │  Generar        │
  │  Cobertura      │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────┐
  │  Reporte HTML   │
  │  coverage/      │
  └─────────────────┘
```

---

## Matriz de Decisión de Tests

```
┌──────────────────────────────────────────────────────────────┐
│  ¿Qué tipo de test necesito?                                │
└──────────────────────────────────────────────────────────────┘

  ¿Es una función/método?
           │
           ├─ SÍ ──> UNIT TEST (Jest)
           │         └─ server/__tests__/*.spec.js
           │
           └─ NO
                │
                ▼
         ¿Es una API endpoint?
                │
                ├─ SÍ ──> INTEGRATION TEST (Supertest)
                │         └─ server/__tests__/*.spec.js
                │
                └─ NO
                     │
                     ▼
              ¿Es una UI web?
                     │
                     ├─ SÍ ──> E2E TEST (Playwright)
                     │         └─ client/e2e/*.spec.js
                     │
                     └─ NO
                          │
                          ▼
                   ¿Es una pantalla mobile?
                          │
                          └─ SÍ ──> COMPONENT TEST (RN Testing Library)
                                    └─ mobile-app/__tests__/*.test.js
```

---

## Checklist de Testing

```
┌──────────────────────────────────────────────────────────────┐
│  Antes de hacer commit:                                      │
└──────────────────────────────────────────────────────────────┘

  [ ] ¿Escribiste pruebas para el nuevo código?
  [ ] ¿Todas las pruebas pasan localmente?
  [ ] ¿La cobertura cumple el mínimo (>75%)?
  [ ] ¿No hay errores de linting?
  [ ] ¿Actualizaste la documentación?
  [ ] ¿Probaste en diferentes navegadores (web)?
  [ ] ¿Verificaste la integración con API?
  [ ] ¿Revisaste los casos edge?
  [ ] ¿Agregaste validaciones de errores?
  [ ] ¿Documentaste casos de prueba complejos?

┌──────────────────────────────────────────────────────────────┐
│  Antes de hacer merge a main:                               │
└──────────────────────────────────────────────────────────────┘

  [ ] ¿Todos los checks de GitHub Actions pasaron?
  [ ] ¿El código fue revisado por otro desarrollador?
  [ ] ¿No hay conflictos con main?
  [ ] ¿Las pruebas E2E pasaron en todos los navegadores?
  [ ] ¿No hay vulnerabilidades de seguridad?
  [ ] ¿El build de producción funciona?
  [ ] ¿Se actualizó el changelog?
  [ ] ¿Se notificó al equipo de cambios importantes?
```

---

## Métricas de Calidad

```
┌──────────────────────────────────────────────────────────────┐
│  Objetivos de Calidad                                        │
└──────────────────────────────────────────────────────────────┘

  Cobertura de Código
  ════════════════════════════════════════════════════════
  API:     ████████████████████████░░░░░░  80% ✅
  Web:     ████████████████████░░░░░░░░░░  70% ✅
  Mobile:  ██████████████████████░░░░░░░░  75% ✅

  Tiempo de Ejecución
  ════════════════════════════════════════════════════════
  API Tests:     < 30s  ✅
  Web E2E:       < 2m   ✅
  Mobile Tests:  < 20s  ✅

  Tasa de Éxito
  ════════════════════════════════════════════════════════
  API:     58/58   100% ✅
  Web:     14/14   100% ✅
  Mobile:  13/13   100% ✅
```

---

**Última actualización:** 2025-12-05  
**Versión:** 1.0.0
