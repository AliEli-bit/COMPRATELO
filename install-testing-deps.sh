#!/bin/bash

# Script de instalación de dependencias de testing para COMPRATELO
# Ejecutar: ./install-testing-deps.sh

set -e

echo "╔═══════════════════════════════════════════╗"
echo "║   📦 Instalando Dependencias de Testing  ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Función para instalar dependencias de un módulo
install_module() {
    local module=$1
    local name=$2
    
    echo "📦 Instalando dependencias de $name..."
    cd "$module"
    
    if [ -f "package.json" ]; then
        npm install
        echo "✅ $name - Dependencias instaladas"
    else
        echo "⚠️  No se encontró package.json en $module"
    fi
    
    cd - > /dev/null
    echo ""
}

# Instalar dependencias de cada módulo
install_module "server" "API (Server)"
install_module "client" "Web (Client)"
install_module "mobile-app" "Mobile App"

# Instalar navegadores de Playwright
echo "🎭 Instalando navegadores de Playwright..."
cd client
npx playwright install
cd ..
echo "✅ Navegadores de Playwright instalados"
echo ""

# Verificar instalación
echo "╔═══════════════════════════════════════════╗"
echo "║   ✅ Verificando Instalación              ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Verificar Jest en server
if [ -d "server/node_modules/jest" ]; then
    echo "✅ Jest instalado en server"
else
    echo "❌ Jest NO instalado en server"
fi

# Verificar Playwright en client
if [ -d "client/node_modules/@playwright" ]; then
    echo "✅ Playwright instalado en client"
else
    echo "❌ Playwright NO instalado en client"
fi

# Verificar Jest en mobile-app
if [ -d "mobile-app/node_modules/jest" ]; then
    echo "✅ Jest instalado en mobile-app"
else
    echo "❌ Jest NO instalado en mobile-app"
fi

echo ""
echo "╔═══════════════════════════════════════════╗"
echo "║   🎉 Instalación Completada               ║"
echo "╚═══════════════════════════════════════════╝"
echo ""
echo "Próximos pasos:"
echo "1. Configurar variables de entorno en server/.env"
echo "2. Iniciar MongoDB: brew services start mongodb-community"
echo "3. Ejecutar pruebas: ./run-all-tests.sh all"
echo ""
