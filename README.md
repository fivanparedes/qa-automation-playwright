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
├── tests/
│   ├── sanity.spec.ts     # Sanity test (preentrega 1)
│   ├── saucedemo.spec.ts  # Suite funcional (preentrega 2)
│   └── checkout.spec.ts   # Flujo E2E de compra (preentrega 3)
├── docs/
│   ├── reporte.png                   # Captura del reporte HTML
│   ├── diagnostico-preentrega-3.md   # Diagnóstico de un fallo con Trace Viewer
│   └── trace-viewer-fallo.png        # Captura de Trace Viewer
├── playwright.config.ts   # Configuración de Playwright
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Configuración

En `playwright.config.ts`:

- `baseURL`: `https://www.saucedemo.com/`
- `screenshot: 'only-on-failure'`: guarda una captura en `test-results/` cuando una prueba falla.
- `trace: 'retain-on-failure'`: graba una traza (`trace.zip`) de cada test y la conserva en `test-results/` solo si el test falla.
- `testIdAttribute: 'data-test'`: Sauce Demo identifica sus elementos con `data-test`, así `getByTestId()` lo usa en lugar del `data-testid` por defecto.
- Proyectos: `chromium` y `firefox`.

## Sanity Test

`tests/sanity.spec.ts` verifica que la pantalla de login de Sauce Demo cargue correctamente:

1. Navega a la `baseURL`.
2. Valida que el título de la página sea `Swag Labs`.
3. Localiza el botón de login (`#login-button`) y valida que esté visible y diga `Login`.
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

Se usa el usuario `standard_user` con la contraseña `secret_sauce`. Son credenciales públicas de práctica que la propia página de Sauce Demo muestra en su pantalla de login; no son datos sensibles. No hace falta ninguna otra configuración.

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

## Reporte de ejecución

Ejecución verificada desde cero (clon limpio → `npm ci` → `npx playwright install chromium firefox` → `npx playwright test`): **16 tests aprobados** (8 tests × Chromium y Firefox).

![Reporte HTML de Playwright](docs/reporte.png)

Para ver el reporte de tu propia ejecución: `npx playwright show-report`.
