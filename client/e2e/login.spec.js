import { test, expect } from '@playwright/test';

test.describe('E2E-01 a E2E-05: Autenticación y Login', () => {

    test('E2E-01: Display login page', async ({ page }) => {
        await page.goto('/login');

        // Verificar que la página de login se muestre correctamente
        await expect(page.locator('input[type="email"]')).toBeVisible();
        await expect(page.locator('input[type="password"]')).toBeVisible();
        await expect(page.locator('button[type="submit"]')).toBeVisible();

        // Verificar título o encabezado
        await expect(page.locator('h1, h2').first()).toContainText(/login|iniciar sesión/i);
    });

    test('E2E-02: Mock login and access dashboard', async ({ page }) => {
        await page.goto('/login');

        // Simular login mediante localStorage
        await page.evaluate(() => {
            localStorage.setItem('token', 'mock-jwt-token');
            localStorage.setItem('user', JSON.stringify({
                id: '123',
                nombre: 'Usuario Test',
                email: 'test@example.com',
                rol: 'cliente'
            }));
        });

        // Navegar al dashboard
        await page.goto('/dashboard');

        // Verificar que el dashboard sea accesible
        await expect(page).toHaveURL(/dashboard/);
        await expect(page.locator('body')).toContainText(/dashboard|panel|inicio/i);
    });

    test('E2E-03: Logout successfully', async ({ page }) => {
        // Configurar sesión activa
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.setItem('token', 'mock-jwt-token');
            localStorage.setItem('user', JSON.stringify({
                id: '123',
                nombre: 'Usuario Test'
            }));
        });

        await page.goto('/dashboard');

        // Buscar y hacer clic en botón de logout
        const logoutButton = page.locator('button, a').filter({ hasText: /cerrar sesión|logout|salir/i });
        await logoutButton.first().click();

        // Verificar redirección a login
        await expect(page).toHaveURL(/login|^\/$/, { timeout: 5000 });

        // Verificar que la sesión se limpió
        const token = await page.evaluate(() => localStorage.getItem('token'));
        expect(token).toBeNull();
    });

    test('E2E-04: Persist login after refresh', async ({ page }) => {
        // Configurar sesión
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.setItem('token', 'mock-jwt-token');
            localStorage.setItem('user', JSON.stringify({
                id: '123',
                nombre: 'Usuario Test'
            }));
        });

        await page.goto('/dashboard');

        // Recargar página
        await page.reload();

        // Verificar que sigue en dashboard
        await expect(page).toHaveURL(/dashboard/);

        // Verificar que el token persiste
        const token = await page.evaluate(() => localStorage.getItem('token'));
        expect(token).toBe('mock-jwt-token');
    });

    test('E2E-05: Redirect to login without auth', async ({ page }) => {
        // Limpiar cualquier sesión existente
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.clear();
        });

        // Intentar acceder a ruta protegida
        await page.goto('/dashboard');

        // Verificar redirección a login
        await expect(page).toHaveURL(/login|^\/$/, { timeout: 5000 });
    });
});
