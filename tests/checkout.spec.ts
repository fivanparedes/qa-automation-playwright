import { test, expect } from '../fixtures/baseTest';
import { env } from '../config/env';
import type { Buyer } from '../pages/CheckoutPage';

const PRODUCTS = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
const BUYER: Buyer = { firstName: 'Ana', lastName: 'García', postalCode: '1000' };

test('checkout E2E: login, agregar dos productos al carrito y confirmar la compra', async ({
  page,
  loginPage,
  inventoryPage,
  cartPage,
  checkoutPage,
}) => {
  await test.step('Login con credenciales válidas', async () => {
    await loginPage.goto();
    await loginPage.login(env.user, env.password);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toBeVisible();
  });

  await test.step('Agregar dos productos al carrito', async () => {
    for (const name of PRODUCTS) {
      await inventoryPage.addToCart(name);
      await expect(inventoryPage.removeButton(name)).toBeVisible();
    }

    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  await test.step('Validar el contenido del carrito', async () => {
    await inventoryPage.openCart();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.itemNames).toHaveText(PRODUCTS);
  });

  await test.step('Completar los datos del comprador', async () => {
    await cartPage.checkout();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await checkoutPage.fillBuyerInfo(BUYER);
  });

  await test.step('Revisar el resumen de la orden', async () => {
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.itemNames).toHaveText(PRODUCTS);
    // Backpack $29.99 + Bike Light $9.99
    await expect(checkoutPage.subtotal).toHaveText('Item total: $39.98');

    await checkoutPage.finish();
  });

  await test.step('Verificar la confirmación de la compra', async () => {
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.confirmationHeading).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
