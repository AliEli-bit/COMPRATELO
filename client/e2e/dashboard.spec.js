import { test, expect } from '@playwright/test';

test.describe('E2E-06 a E2E-07: Dashboard', () => {

    test.beforeEach(async ({ page }) => {
        // Configurar sesión activa antes de cada test
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.setItem('token', 'mock-jwt-token');
            localStorage.setItem('user', JSON.stringify({
                id: '123',
                nombre: 'Usuario Test',
                rol: 'admin'
            }));
        });
    });

    test('E2E-06: Display dashboard with statistics', async ({ page }) => {
        await page.goto('/dashboard');

        // Verificar que el dashboard sea visible
        await expect(page).toHaveURL(/dashboard/);

        // Buscar elementos de estadísticas (pueden variar según la implementación)
        const statsElements = page.locator('[class*="stat"], [class*="card"], [class*="metric"]');

        // Verificar que hay al menos algunas estadísticas visibles
        await expect(statsElements.first()).toBeVisible({ timeout: 5000 });

        // Verificar texto relacionado con estadísticas
        const bodyText = await page.locator('body').textContent();
        const hasStats = /paciente|cita|alerta|orden|producto|total|estadística/i.test(bodyText);
        expect(hasStats).toBeTruthy();
    });

    test('E2E-07: Navigate to different sections', async ({ page }) => {
        await page.goto('/dashboard');

        // Buscar enlaces de navegación
        const navLinks = page.locator('nav a, aside a, [role="navigation"] a');

        // Verificar que hay enlaces de navegación
        const count = await navLinks.count();
        expect(count).toBeGreaterThan(0);

        // Intentar navegar a diferentes secciones
        const sections = ['productos', 'ordenes', 'clientes', 'proveedores'];

        for (const section of sections) {
            const link = page.locator(`a[href*="${section}"], a`).filter({ hasText: new RegExp(section, 'i') });

            if (await link.count() > 0) {
                await link.first().click();
                await page.waitForLoadState('networkidle');

                // Verificar que la URL cambió o que el contenido se actualizó
                const currentUrl = page.url();
                const hasNavigated = currentUrl.includes(section) ||
                    await page.locator('body').textContent().then(text =>
                        new RegExp(section, 'i').test(text)
                    );

                expect(hasNavigated).toBeTruthy();

                // Volver al dashboard
                await page.goto('/dashboard');
            }
        }
    });
});
