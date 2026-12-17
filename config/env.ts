// Carga .env si existe (Node >= 20.12). Sin .env se usan los valores por defecto.
try {
  process.loadEnvFile();
} catch {
  // No hay .env: se usan las variables del sistema o los valores por defecto.
}

export const env = {
  baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com/',
  // Credenciales públicas de práctica que Sauce Demo muestra en su pantalla de login.
  user: process.env.SAUCE_USER ?? 'standard_user',
  password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
};
