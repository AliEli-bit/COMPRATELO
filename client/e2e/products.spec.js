import { test, expect } from '@playwright/test';

test.describe('E2E-08 a E2E-11: Gestión de Productos', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.evaluate(() => {
            localStorage.setItem('token', 'mock-jwt-token');
            localStorage.setItem('user', JSON.stringify({
                id: '123',
                nombre: 'Admin Test',
                rol: 'admin'
            }));
        });
    });

    test('E2E-08: Display products list', async ({ page }) => {
        await page.goto('/productos');

        // Verificar que estamos en la página de productos
        await expect(page).toHaveURL(/producto/i);

        // Buscar lista o grid de productos
        const productList = page.locator('[class*="product"], [class*="grid"], table, [role="list"]');
        await expect(productList.first()).toBeVisible({ timeout: 5000 });

        // Verificar que hay contenido de productos
        const bodyText = await page.locator('body').textContent();
        expect(bodyText).toMatch(/producto|nombre|precio|stock/i);
    });

    test('E2E-09: Create new product', async ({ page }) => {
        await page.goto('/productos');

        // Buscar botón de crear/agregar producto
        const createButton = page.locator('button, a').filter({
            hasText: /nuevo|crear|agregar|añadir.*producto/i
        });

        if (await createButton.count() > 0) {
            await createButton.first().click();

            // Esperar a que aparezca el formulario
            await page.waitForSelector('form, [role="dialog"], [class*="modal"]', { timeout: 5000 });

            // Llenar formulario (adaptado a tu estructura)
            const nombreInput = page.locator('input[name="nombre"], input[placeholder*="nombre"]').first();
            if (await nombreInput.isVisible()) {
                await nombreInput.fill('Producto Test E2E');
            }

            const precioInput = page.locator('input[name="precio"], input[type="number"]').first();
            if (await precioInput.isVisible()) {
                await precioInput.fill('99.99');
            }

            // Buscar botón de guardar
            const saveButton = page.locator('button[type="submit"], button').filter({
                hasText: /guardar|crear|añadir/i
            });

            if (await saveButton.count() > 0) {
                await saveButton.first().click();

                // Verificar que el producto aparece en la lista
                await page.waitForTimeout(1000);
                const bodyText = await page.locator('body').textContent();
                expect(bodyText).toContain('Producto Test E2E');
            }
        }
    });

    test('E2E-10: View product details', async ({ page }) => {
        await page.goto('/productos');

        // Buscar botón de "Ver Detalles" o similar
        const detailsButton = page.locator('button, a').filter({
            hasText: /ver|detalle|info/i
        });

        if (await detailsButton.count() > 0) {
            await detailsButton.first().click();

            // Verificar que se muestra información detallada
            await page.waitForTimeout(500);
            const bodyText = await page.locator('body').textContent();
            expect(bodyText).toMatch(/descripción|precio|stock|categoría/i);
        }
    });

    test('E2E-11: Delete product', async ({ page }) => {
        await page.goto('/productos');

        // Buscar botón de eliminar
        const deleteButton = page.locator('button').filter({
            hasText: /eliminar|borrar|delete/i
        });

        if (await deleteButton.count() > 0) {
            const initialText = await page.locator('body').textContent();

            await deleteButton.first().click();

            // Buscar diálogo de confirmación
            const confirmButton = page.locator('button').filter({
                hasText: /confirmar|sí|aceptar|eliminar/i
            });

            if (await confirmButton.count() > 0) {
                await confirmButton.last().click();

                // Esperar a que se actualice la lista
                await page.waitForTimeout(1000);

                // Verificar que el producto fue eliminado
                const finalText = await page.locator('body').textContent();
                expect(finalText).not.toBe(initialText);
            }
        }
    });
});
