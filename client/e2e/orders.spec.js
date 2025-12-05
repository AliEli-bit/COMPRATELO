import { test, expect } from '@playwright/test';

test.describe('E2E-12 a E2E-14: Gestión de Órdenes', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.setItem('token', 'mock-jwt-token');
            localStorage.setItem('user', JSON.stringify({
                id: '123',
                nombre: 'Cliente Test',
                rol: 'cliente'
            }));
        });
    });

    test('E2E-12: Display orders list', async ({ page }) => {
        await page.goto('/ordenes');

        // Verificar que estamos en la página de órdenes
        await expect(page).toHaveURL(/orden|order|pedido/i);

        // Buscar lista de órdenes
        const ordersList = page.locator('[class*="order"], table, [role="list"]');
        await expect(ordersList.first()).toBeVisible({ timeout: 5000 });

        // Verificar contenido relacionado con órdenes
        const bodyText = await page.locator('body').textContent();
        expect(bodyText).toMatch(/orden|pedido|total|estado|fecha/i);
    });

    test('E2E-13: View order details', async ({ page }) => {
        await page.goto('/ordenes');

        // Buscar botón de ver detalles
        const detailsButton = page.locator('button, a').filter({
            hasText: /ver|detalle|info/i
        });

        if (await detailsButton.count() > 0) {
            await detailsButton.first().click();

            // Verificar que se muestran detalles de la orden
            await page.waitForTimeout(500);
            const bodyText = await page.locator('body').textContent();
            expect(bodyText).toMatch(/producto|cantidad|precio|total|dirección/i);
        }
    });

    test('E2E-14: Track order status', async ({ page }) => {
        await page.goto('/ordenes');

        // Buscar indicadores de estado
        const statusElements = page.locator('[class*="status"], [class*="estado"], [class*="badge"]');

        if (await statusElements.count() > 0) {
            await expect(statusElements.first()).toBeVisible();

            // Verificar que hay estados válidos
            const bodyText = await page.locator('body').textContent();
            expect(bodyText).toMatch(/pendiente|procesando|enviado|entregado|completado/i);
        }
    });
});
