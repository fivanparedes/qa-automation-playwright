import { test, expect } from '@playwright/test';

// Credenciales públicas de práctica, publicadas en la propia página de Sauce Demo.
const USER = 'standard_user';
const PASSWORD = 'secret_sauce';

const PRODUCTS = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];

test('checkout E2E: login, agregar dos productos al carrito y confirmar la compra', async ({ page }) => {
  await test.step('Login con credenciales válidas', async () => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USER);
    await page.getByPlaceholder('Passwuurd').fill(PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByText('Products')).toBeVisible();
  });

  await test.step('Agregar dos productos al carrito', async () => {
    for (const name of PRODUCTS) {
      const item = page.getByTestId('inventory-item').filter({ hasText: name });
      await item.getByRole('button', { name: 'Add to cart' }).click();
      await expect(item.getByRole('button', { name: 'Remove' })).toBeVisible();
    }

    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
  });

  await test.step('Validar el contenido del carrito', async () => {
    await page.getByTestId('shopping-cart-link').click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(PRODUCTS);
  });

  await test.step('Completar los datos del comprador', async () => {
    await page.getByRole('button', { name: 'Checkout' }).click();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await page.getByPlaceholder('First Name').fill('Ana');
    await page.getByPlaceholder('Last Name').fill('García');
    await page.getByPlaceholder('Zip/Postal Code').fill('1000');
    await page.getByRole('button', { name: 'Continue' }).click();
  });

  await test.step('Revisar el resumen de la orden', async () => {
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(PRODUCTS);
    // Backpack $29.99 + Bike Light $9.99
    await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $39.98');

    await page.getByRole('button', { name: 'Finish' }).click();
  });

  await test.step('Verificar la confirmación de la compra', async () => {
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });
});
