import { test, expect } from '@playwright/test';

// Credenciales públicas de práctica, publicadas en la propia página de Sauce Demo.
const USER = 'standard_user';
const PASSWORD = 'secret_sauce';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('Login', () => {
  test('smoke: la pantalla de login muestra sus elementos principales', async ({ page }) => {
    await expect(page).toHaveTitle('Swag Labs');
    await expect(page.getByText('Swag Labs')).toBeVisible();
    await expect(page.getByPlaceholder('Username')).toBeEditable();
    await expect(page.getByPlaceholder('Password')).toBeEditable();
    await expect(page.getByRole('button', { name: 'Login' })).toBeEnabled();
  });

  test('login exitoso con credenciales válidas redirige al inventario', async ({ page }) => {
    await page.getByPlaceholder('Username').fill(USER);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByText('Products')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add to cart' })).toHaveCount(6);
  });

  test('login con contraseña inválida muestra un mensaje de error', async ({ page }) => {
    await page.getByPlaceholder('Username').fill(USER);
    await page.getByPlaceholder('Password').fill('clave_incorrecta');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByRole('alert')).toContainText('Username and password do not match any user in this service');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('login sin usuario indica que el usuario es obligatorio', async ({ page }) => {
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByRole('alert')).toHaveText('Epic sadface: Username is required');
  });
});

test.describe('Inventario', () => {
  // Cada test inicia sesión por su cuenta: el carrito vive en el localStorage
  // de un contexto de navegador nuevo, así que siempre arranca vacío.
  test.beforeEach(async ({ page }) => {
    await page.getByPlaceholder('Username').fill(USER);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('agregar un producto al carrito actualiza el contador y el botón', async ({ page }) => {
    await page.getByRole('button', { name: 'Add to cart' }).first().click();

    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await expect(page.getByRole('button', { name: 'Remove' })).toHaveCount(1);
  });

  test('quitar un producto del carrito lo hace desaparecer', async ({ page }) => {
    await page.getByRole('button', { name: 'Add to cart' }).first().click();
    await page.getByTestId('shopping-cart-link').click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();

    await page.getByRole('button', { name: 'Remove' }).click();

    await expect(page.getByText('Sauce Labs Backpack')).toHaveCount(0);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  test('ordenar por precio de menor a mayor muestra primero el producto más barato', async ({ page }) => {
    const sort = page.getByRole('combobox');
    await sort.selectOption({ label: 'Price (low to high)' });

    await expect(sort).toHaveValue('lohi');
    await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');
    await expect(page.getByTestId('inventory-item-name').first()).toHaveText('Sauce Labs Onesie');
  });
});
