#!/bin/bash

# Script para ejecutar todas las pruebas del proyecto COMPRATELO
# Uso: ./run-all-tests.sh [api|web|mobile|all]

set -e

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🧪 COMPRATELO - Test Runner            ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════╝${NC}"
echo ""

# Función para ejecutar pruebas de API
run_api_tests() {
    echo -e "${YELLOW}📡 Ejecutando pruebas de API...${NC}"
    cd server
    
    if [ ! -d "node_modules" ]; then
        echo -e "${BLUE}📦 Instalando dependencias...${NC}"
        npm install
    fi
    
    echo -e "${GREEN}✓ Ejecutando tests...${NC}"
    npm test
    
    cd ..
    echo -e "${GREEN}✅ Pruebas de API completadas${NC}"
    echo ""
}

# Función para ejecutar pruebas Web
run_web_tests() {
    echo -e "${YELLOW}🌐 Ejecutando pruebas E2E Web...${NC}"
    cd client
    
    if [ ! -d "node_modules" ]; then
        echo -e "${BLUE}📦 Instalando dependencias...${NC}"
        npm install
    fi
    
    # Instalar navegadores de Playwright si es necesario
    if ! npx playwright --version &> /dev/null; then
        echo -e "${BLUE}🎭 Instalando navegadores Playwright...${NC}"
        npx playwright install
    fi
    
    echo -e "${GREEN}✓ Ejecutando tests E2E...${NC}"
    npm test
    
    cd ..
    echo -e "${GREEN}✅ Pruebas Web completadas${NC}"
    echo ""
}

# Función para ejecutar pruebas Mobile
run_mobile_tests() {
    echo -e "${YELLOW}📱 Ejecutando pruebas Mobile...${NC}"
    cd mobile-app
    
    if [ ! -d "node_modules" ]; then
        echo -e "${BLUE}📦 Instalando dependencias...${NC}"
        npm install
    fi
    
    echo -e "${GREEN}✓ Ejecutando tests...${NC}"
    npm test -- --watchAll=false
    
    cd ..
    echo -e "${GREEN}✅ Pruebas Mobile completadas${NC}"
    echo ""
}

# Función para mostrar resumen
show_summary() {
    echo ""
    echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║   📊 Resumen de Pruebas                   ║${NC}"
    echo -e "${BLUE}╚═══════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${GREEN}✅ Todas las pruebas completadas exitosamente${NC}"
    echo ""
    echo "Reportes generados:"
    echo "  - API: server/coverage/"
    echo "  - Web: client/playwright-report/"
    echo "  - Mobile: mobile-app/coverage/"
    echo ""
}

# Main
case "${1:-all}" in
    api)
        run_api_tests
        ;;
    web)
        run_web_tests
        ;;
    mobile)
        run_mobile_tests
        ;;
    all)
        run_api_tests
        run_web_tests
        run_mobile_tests
        show_summary
        ;;
    *)
        echo -e "${RED}❌ Opción inválida${NC}"
        echo "Uso: $0 [api|web|mobile|all]"
        exit 1
        ;;
esac

echo -e "${GREEN}🎉 ¡Proceso completado!${NC}"
