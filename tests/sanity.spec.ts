import { test, expect } from '@playwright/test';

test('la página de login de Sauce Demo carga correctamente', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Swag Labs');

  const loginButton = page.locator('#login-button');
  await expect(loginButton).toBeVisible();
  await expect(loginButton).toHaveValue('Login');

  await expect(page.getByPlaceholder('Username')).toBeVisible();
  await expect(page.getByPlaceholder('Password')).toBeVisible();
});
