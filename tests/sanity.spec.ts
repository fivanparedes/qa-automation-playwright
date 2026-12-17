import { test, expect } from '../fixtures/baseTest';

test('la página de login de Sauce Demo carga correctamente', async ({ page, loginPage }) => {
  await loginPage.goto();

  await expect(page).toHaveTitle('Swag Labs');

  await expect(loginPage.loginButton).toBeVisible();
  await expect(loginPage.loginButton).toHaveValue('Login');

  await expect(loginPage.username).toBeVisible();
  await expect(loginPage.password).toBeVisible();
});
