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
npm install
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
├── tests/
│   └── sanity.spec.ts     # Sanity test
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
- Proyectos: `chromium` y `firefox`.

## Sanity Test

`tests/sanity.spec.ts` verifica que la pantalla de login de Sauce Demo cargue correctamente:

1. Navega a la `baseURL`.
2. Valida que el título de la página sea `Swag Labs`.
3. Localiza el botón de login (`#login-button`) y valida que esté visible y diga `Login`.
4. Valida que los campos `Username` y `Password` estén visibles.

Si alguna de estas validaciones falla, la aplicación no está en condiciones de ser probada en profundidad.
