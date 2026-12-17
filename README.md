# QA Automation con Playwright

Proyecto de automatización de pruebas end-to-end con **Playwright Test** y **TypeScript**, sobre la aplicación de práctica [Sauce Demo](https://www.saucedemo.com/).

## Tecnologías

- [Node.js](https://nodejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Playwright Test](https://playwright.dev/)
- Navegadores: Chromium y Firefox

## Requisitos

- Node.js 18 o superior (incluye npm)
- Git

## Instalación

```bash
git clone <URL-del-repositorio>
cd qa-automation-playwright
npm ci        # instala exactamente las versiones de package-lock.json (o npm install)
```

> Si aparece `playwright: not found`, faltan las dependencias: ejecutá `npm ci` dentro de la carpeta del proyecto antes de correr los tests. Usá siempre `npx playwright ...` o `npm test`, que toman Playwright de `node_modules`.

Configurar las variables de entorno (opcional):

```bash
cp .env.example .env
```

Instalar los navegadores de Playwright:

```bash
npx playwright install chromium firefox
```

> En Linux, si faltan dependencias del sistema: `npx playwright install --with-deps chromium firefox`

## Ejecutar los tests

```bash
npx playwright test            # headless, en Chromium y Firefox
npx playwright test --headed   # mostrando el navegador
npx playwright show-report     # abrir el reporte HTML
```

También se puede usar `npm test`.

## Estructura

```
qa-automation-playwright/
├── pages/                 # Page Objects: locators y acciones de cada página
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── fixtures/
│   └── baseTest.ts        # test extendido con test.extend() que entrega los Page Objects
├── config/
│   └── env.ts             # Lee las variables de entorno (.env) con valores por defecto
├── tests/
│   ├── sanity.spec.ts     # Sanity test (preentrega 1)
│   ├── saucedemo.spec.ts  # Suite funcional (preentrega 2)
│   └── checkout.spec.ts   # Flujo E2E de compra (preentrega 3, refactorizado en la 4)
├── docs/
│   ├── reporte.png                   # Captura del reporte HTML
│   ├── diagnostico-preentrega-3.md   # Diagnóstico de un fallo con Trace Viewer
│   └── trace-viewer-fallo.png        # Captura de Trace Viewer
├── playwright.config.ts   # Configuración de Playwright
├── .env.example           # Variables de entorno documentadas (sin datos sensibles)
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Configuración

En `playwright.config.ts`:

- `baseURL`: se toma de `BASE_URL` (por defecto `https://www.saucedemo.com/`) a través de `config/env.ts`.
- `screenshot: 'only-on-failure'`: guarda una captura en `test-results/` cuando una prueba falla.
- `trace: 'retain-on-failure'`: graba una traza (`trace.zip`) de cada test y la conserva en `test-results/` solo si el test falla.
- `testIdAttribute: 'data-test'`: Sauce Demo identifica sus elementos con `data-test`, así `getByTestId()` lo usa en lugar del `data-testid` por defecto.
- Proyectos: `chromium` y `firefox`.

## Sanity Test

`tests/sanity.spec.ts` verifica que la pantalla de login de Sauce Demo cargue correctamente:

1. Navega a la `baseURL`.
2. Valida que el título de la página sea `Swag Labs`.
3. Valida que el botón de login (`getByRole('button', { name: 'Login' })`) esté visible y diga `Login`.
4. Valida que los campos `Username` y `Password` estén visibles.

Si alguna de estas validaciones falla, la aplicación no está en condiciones de ser probada en profundidad.

## Suite funcional (preentrega 2)

**Aplicación automatizada:** [Sauce Demo (Swag Labs)](https://www.saucedemo.com/), una tienda de práctica con login, listado de productos y carrito.

`tests/saucedemo.spec.ts` contiene 7 tests independientes:

| Grupo | Test | Qué valida |
|-------|------|------------|
| Login | Smoke: la pantalla de login muestra sus elementos principales | Título, campos editables y botón `Login` habilitado |
| Login | Login exitoso con credenciales válidas | Redirección a `inventory.html`, título `Products` y 6 productos |
| Login | Login con contraseña inválida | Aparece el mensaje de error y no se navega al inventario |
| Login | Login sin usuario | Mensaje `Username is required` |
| Inventario | Agregar un producto al carrito | El contador del carrito muestra `1` y el botón cambia a `Remove` |
| Inventario | Quitar un producto del carrito | El producto desaparece del carrito y el contador se oculta |
| Inventario | Ordenar por precio de menor a mayor | El primer producto pasa a ser el más barato (`$7.99`) |

### Buenas prácticas aplicadas

- **Locators semánticos:** `getByRole()`, `getByPlaceholder()` y `getByText()`. Solo se usa `getByTestId()` donde el elemento no tiene rol ni texto accesible (icono y contador del carrito, nombres y precios del listado).
- **Assertions web-first:** `toBeVisible()`, `toHaveText()`, `toContainText()`, `toHaveURL()`, `toHaveCount()`, `toHaveValue()`, `toBeEnabled()` y `toBeEditable()`. No se usan `waitForTimeout()` ni pausas fijas.
- **Independencia:** un `test.beforeEach()` navega a la página de login antes de cada test, y los tests de inventario inician sesión en su propio `beforeEach()`. Sauce Demo guarda el carrito en el `localStorage` del navegador, y Playwright crea un contexto nuevo para cada test, así que el carrito siempre arranca vacío y no queda estado en ningún servidor.

### Ejecutar la suite

```bash
npx playwright test                                   # toda la suite, en Chromium y Firefox
npx playwright test tests/saucedemo.spec.ts           # solo la suite funcional
npx playwright test -g "login exitoso"                # un test individual, por nombre
npx playwright test --project=chromium --headed       # un navegador, mostrando la ventana
```

### Datos de prueba

Se usa el usuario `standard_user` con la contraseña `secret_sauce`. Son credenciales públicas de práctica que la propia página de Sauce Demo muestra en su pantalla de login; no son datos sensibles. Se leen desde variables de entorno (ver [Variables de entorno](#variables-de-entorno)).

## Flujo E2E de compra (preentrega 3)

`tests/checkout.spec.ts` automatiza una compra completa en Sauce Demo, organizada con `test.step()`:

1. **Login** con `standard_user` / `secret_sauce` y verificación del inventario.
2. **Selección de productos:** agrega `Sauce Labs Backpack` y `Sauce Labs Bike Light`; el contador del carrito muestra `2`.
3. **Validación intermedia:** en el carrito están exactamente esos dos productos.
4. **Datos del comprador:** completa nombre, apellido y código postal.
5. **Resumen:** comprueba los productos y el subtotal (`Item total: $39.98`) y presiona `Finish`.
6. **Confirmación:** la URL es `checkout-complete.html`, aparece `Thank you for your order!` y el carrito queda vacío.

Usa los mismos locators semánticos y assertions web-first que la suite anterior, sin `waitForTimeout()`.

### Ejecutar el flujo E2E

```bash
npx playwright test tests/checkout.spec.ts                      # Chromium y Firefox
npx playwright test tests/checkout.spec.ts --project=chromium --headed
```

### Capturas y trazas

Con la configuración de `playwright.config.ts` (`screenshot: 'only-on-failure'` y `trace: 'retain-on-failure'`), cuando un test falla queda en `test-results/<carpeta-del-test>/`:

- `test-failed-1.png`: captura de la pantalla en el momento del fallo.
- `trace.zip`: traza completa (acciones, snapshots del DOM, red, consola).

Para abrir la traza:

```bash
npx playwright show-trace test-results/<carpeta-del-test>/trace.zip
# o desde el reporte HTML:
npx playwright show-report
```

`test-results/` y `playwright-report/` están en `.gitignore`: las trazas no se suben al repositorio.

### Diagnóstico de un fallo

Se provocó un fallo intencional en el flujo E2E y se analizó con Trace Viewer. El análisis está en [docs/diagnostico-preentrega-3.md](docs/diagnostico-preentrega-3.md).

## Arquitectura (preentrega 4)

### Page Object Model

Cada clase de `pages/` recibe la `Page` de Playwright en el constructor, define sus locators una sola vez y expone métodos que representan acciones del usuario:

| Page Object | Locators | Acciones |
|-------------|----------|----------|
| `LoginPage` | `username`, `password`, `loginButton` | `goto()`, `login(user, password)` |
| `InventoryPage` | `title`, `cartBadge`, `cartLink`, `item(name)`, `removeButton(name)` | `addToCart(name)`, `openCart()` |
| `CartPage` | `itemNames`, `checkoutButton` | `checkout()` |
| `CheckoutPage` | `itemNames`, `subtotal`, `confirmationHeading` | `fillBuyerInfo(buyer)`, `finish()` |

Los Page Objects no contienen assertions: exponen los locators y el test decide qué validar.

### Fixtures

`fixtures/baseTest.ts` extiende el `test` de Playwright con `test.extend()`. Cada fixture (`loginPage`, `inventoryPage`, `cartPage`, `checkoutPage`) toma la fixture `page`, instancia el Page Object y lo entrega con `use()`. También reexporta `expect`.

```ts
import { test, expect } from '../fixtures/baseTest';

test('debe iniciar sesión', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(env.user, env.password);
  await expect(page).toHaveURL(/inventory\.html/);
});
```

### Variables de entorno

`config/env.ts` carga el archivo `.env` (si existe) con `process.loadEnvFile()` de Node, sin dependencias extra, y expone un objeto `env`. Si una variable no está definida se usa su valor por defecto, así el proyecto funciona sin `.env`.

| Variable | Uso | Valor por defecto |
|----------|-----|-------------------|
| `BASE_URL` | `baseURL` de `playwright.config.ts` | `https://www.saucedemo.com/` |
| `SAUCE_USER` | Usuario de login | `standard_user` |
| `SAUCE_PASSWORD` | Contraseña de login | `secret_sauce` |

```bash
cp .env.example .env    # y editar los valores
# o directamente en la línea de comandos:
SAUCE_USER=standard_user npx playwright test
```

`.env` está en `.gitignore`; solo se versiona `.env.example`, que no contiene datos sensibles.

### Ejecutar las pruebas

```bash
npx playwright test tests/checkout.spec.ts   # test refactorizado
npx playwright test                          # suite completa
```

## Refactorización del Módulo 4

**Test seleccionado:** `tests/checkout.spec.ts`, el flujo E2E de compra de la preentrega 3.

**Qué estaba repetido:** el test (y la suite de la preentrega 2) escribía directamente los selectores y los pasos de cada interacción: completar usuario y contraseña y presionar `Login`, buscar la tarjeta de un producto con `getByTestId('inventory-item').filter(...)` para agregarlo, localizar el contador del carrito, y completar uno por uno los campos del comprador. Los mismos locators (`inventory-item-name`, `shopping-cart-badge`) aparecían en varios pasos, y las credenciales estaban fijas en cada archivo.

**Qué se creó:**

- Page Objects `LoginPage`, `InventoryPage`, `CartPage` y `CheckoutPage` en `pages/`.
- Fixtures `loginPage`, `inventoryPage`, `cartPage` y `checkoutPage` en `fixtures/baseTest.ts`.
- `config/env.ts` y `.env.example` para `baseURL` y credenciales. `saucedemo.spec.ts` también toma las credenciales de ahí.
- `sanity.spec.ts` también usa la fixture `loginPage`: se eliminó el selector por ID `#login-button` (feedback de la preentrega 2) y ahora la suite usa solo locators semánticos.

**Antes:**

```ts
await page.goto('/');
await page.getByPlaceholder('Username').fill(USER);
await page.getByPlaceholder('Password').fill(PASSWORD);
await page.getByRole('button', { name: 'Login' }).click();
// ...
const item = page.getByTestId('inventory-item').filter({ hasText: name });
await item.getByRole('button', { name: 'Add to cart' }).click();
await expect(item.getByRole('button', { name: 'Remove' })).toBeVisible();
```

**Después:**

```ts
await loginPage.goto();
await loginPage.login(env.user, env.password);
// ...
await inventoryPage.addToCart(name);
await expect(inventoryPage.removeButton(name)).toBeVisible();
```

**Resultado:** el test ya no contiene selectores; se lee como el escenario de negocio (login → agregar productos → carrito → datos → resumen → confirmación) y conserva todas las assertions originales (URLs, contador `2`, productos del carrito y del resumen, subtotal `$39.98`, mensaje de confirmación y carrito vacío). Si cambia un selector de Sauce Demo, se corrige en un solo Page Object.

## Reporte de ejecución

Suite completa: **18 tests aprobados** (9 tests × Chromium y Firefox).

![Reporte HTML de Playwright](docs/reporte.png)

Para ver el reporte de tu propia ejecución: `npx playwright show-report`.
