# Diagnóstico: Preentrega 3

## Test analizado

`tests/checkout.spec.ts` → **checkout E2E: login, agregar dos productos al carrito y confirmar la compra** (proyecto `chromium`).

## Fallo provocado

En el último paso del flujo (`Verificar la confirmación de la compra`) se cambió a propósito el texto del encabezado esperado en la página de confirmación:

```ts
// Original
await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
// Modificado temporalmente
await expect(page.getByRole('heading', { name: 'Your order was rejected' })).toBeVisible();
```

Comando usado:

```bash
npx playwright test tests/checkout.spec.ts --project=chromium
```

## Resultado esperado (según el test modificado)

Que en la página `checkout-complete.html` aparezca un encabezado con el texto `Your order was rejected`.

## Resultado obtenido

La assertion `toBeVisible()` falló al cumplirse el timeout de 5000 ms:

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Your order was rejected' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found
```

La compra en realidad se completó bien: la aplicación mostraba el encabezado `Thank you for your order!`.

## Evidencia en Trace Viewer

Traza abierta con:

```bash
npx playwright show-trace test-results/<carpeta-del-test>/trace.zip
```

![Trace Viewer mostrando la assertion fallida](trace-viewer-fallo.png)

Lo que muestra Trace Viewer:

- **Panel Actions:** todos los pasos (`test.step`) previos terminan bien (login, agregar productos, carrito, datos del comprador, resumen). El único en rojo es `Verificar la confirmación de la compra`, y dentro de él falla `Expect "toBeVisible"` sobre `getByRole('heading', { name: 'Your order was rejected' })`, que tarda 5.0 s (el timeout completo).
- **Expect "toHaveURL"**, justo antes, pasa: el navegador sí llegó a `checkout-complete.html`, así que el flujo de compra no se rompió.
- **Snapshot del DOM:** en la URL `https://www.saucedemo.com/checkout-complete.html` aparecen el título `Checkout: Complete!`, el ícono de confirmación y el encabezado **`Thank you for your order!`**. No hay ningún elemento con el texto `Your order was rejected`.
- **Pestaña Errors:** muestra el mensaje `element(s) not found` y apunta a `checkout.spec.ts:58`.
- **Call log:** Playwright estuvo esperando ese locator durante todo el timeout sin encontrarlo; no hubo errores de red ni de consola relacionados.

## Causa identificada

El error está en el test, no en la aplicación. La assertion buscaba un texto (`Your order was rejected`) que Sauce Demo no muestra nunca tras una compra exitosa. El snapshot de Trace Viewer confirma que la página estaba en el estado correcto y que el texto real del encabezado es `Thank you for your order!`.

## Corrección aplicada

Se volvió a poner el texto real en la assertion:

```ts
await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
```

Al volver a ejecutar `npx playwright test`, la suite completa pasa en Chromium y Firefox (18 tests, incluido el flujo E2E).
