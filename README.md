# Tienda UCJC - Compra (Variante C)

Repositorio del micro-frontend de **Compra** para el proyecto conjunto *Tienda UCJC*.

---

## 1. Información del Equipo

- **Pieza:** Compra — Variante C (Carrito, gestión de unidades, multimoneda, campañas y confirmación de pedido).
- **Custom Element:** `<ucjc-compra>`
- **Versión preparada:** `0.5.0`
- **Conformidad de presentación:** `ucjc-presentacion-campus@1`
- **Responsable:** Daniel Molina Vitón
- **Integrantes:**
  - Daniel Molina Vitón (Responsable)
  - Mario González Baranda
  - Juan Cruz Romero
  - Jaime Moraleda Loran
  - Jaime Nicolás Mas

---

## 2. Descripción

Microfrontend de Compra de la Tienda UCJC.

Permite recibir artículos desde el catálogo de Descubrimiento, gestionar cantidades por línea (hasta 99 unidades por producto), eliminar artículos individuales o vaciar el carrito con opción de **Deshacer**, y confirmar el pedido una vez iniciada sesión. Además, incorpora:

- **Separación por divisa y campaña:** cada línea se agrupa por la clave compuesta `productoId | moneda | campaña`. Los totales de distintas divisas (`EUR`, `USD`, `GBP`) se calculan y muestran por separado sin mezclarse entre sí, aplicando conversión desde euros con el tipo de referencia del BCE redondeado a la baja.
- **Persistencia local:** sincronización automática en `localStorage` (`ucjc-compra:carrito`) con validación de esquema y retrocompatibilidad.
- **Flujo guiado de confirmación:** indicador visual de estado (`1. Carrito`, `2. Sesión`, `3. Confirmar`), bloqueo accesible (`aria-describedby`) si falta sesión o productos, y resumen detallado del último pedido confirmado.

---

## 3. Tecnologías

- HTML5, CSS3 (Custom Properties / Design Tokens `--ucjc-*`) y JavaScript (ES Modules).
- Web Components: Custom Elements y Shadow DOM encapsulado.
- Vite (empaquetado de librería ES Module en `v0.5.0/remote.js`).
- Vitest y JSDOM para pruebas unitarias, de contratos y de conformidad CSS.
- GitHub Actions y GitHub Pages para publicación y versionado.

---

## 4. Ejecución local

Desde la carpeta del proyecto:

    npm install
    npm run dev

Abrir `/demo/` en la dirección que indique Vite (habitualmente `http://localhost:5173/demo/`). Esta página monta `<ucjc-compra>` desde el código fuente.

---

## 5. Pruebas, compilación y comprobación

    # Ejecutar suite completa de 66 tests (Vitest + JSDOM)
    npm test

    # Generar el bundle de integración versionado (v0.5.0/remote.js)
    npm run build
    npm run preview

La compilación genera la carpeta `v0.5.0/` con el módulo de integración `v0.5.0/remote.js` y la página de demostración lista para su despliegue.

---

## 6. Integración

Tras publicar la versión, cargar el módulo e incluir el Custom Element apuntando a `v0.5.0`:

    <ucjc-compra></ucjc-compra>
    <script type="module" src="https://dani84mol.github.io/tienda-ucjc-compra/v0.5.0/remote.js"></script>

---

## 7. Contratos de Eventos y Presentación

El componente se comunica a través del bus oficial del shell (`window.ucjcCampus` versión `'1'`), manteniendo respaldo automático sobre `window` (`CustomEvent`) para ejecución aislada y liberando todos sus listeners en `disconnectedCallback()`.

### Eventos escuchados

1. **`ucjc:descubrimiento:anadir-al-carrito@1`**: valida los 4 campos obligatorios (`productoId`, `nombre`, `precio`, `cantidad`) e incorpora el artículo al carrito asociándolo a la moneda y campaña activas en ese momento.
2. **`ucjc:identidad:sesion-cambiada@1`**: vincula la confirmación al `usuario.id` autenticado y limpia el resumen de pedido previo al cambiar o cerrar sesión.
3. **`ucjc:descubrimiento:campana-cambiada@1`**: muestra el banner informativo de campaña activa y etiqueta las nuevas líneas añadidas.
4. **`ucjc:descubrimiento:moneda-cambiada@1`**: actualiza la divisa en la que entran los siguientes productos añadidos desde el catálogo.
5. **`ucjc:identidad:preferencias-cambiadas@1`**. Identidad anuncia las preferencias al cargar su pieza y al cambiarlas. Compra C las consume y actualiza inmediatamente su Shadow DOM. [Contrato firmado](https://github.com/cesar-andress/tienda-ucjc-contratos/blob/main/eventos/ucjc-identidad-preferencias-cambiadas%401.md)

#### Preferencias de presentación

| Campo de `detail` | Validación en Compra C |
| --- | --- |
| `idioma` | Código de idioma BCP 47 corto de dos o tres letras. Compra traduce al español (`es`) y al inglés (`en`). Para otros códigos cortos, como `lt`, muestra español. |
| `densidad` | `comoda` o `compacta`. |
| `momento` | Fecha y hora ISO 8601 con fecha de calendario válida. Ejemplos válidos son `2026-12-09T15:20:00Z` y `2026-12-09T16:20:00+01:00`. |

Los tres campos son obligatorios. Un campo adicional, ausente o inválido hace que se conserve la vista anterior. Cada recepción válida se registra con `[evento ucjc]`. Al desmontarse, Compra llama a la función de baja de cada suscripción, incluida la de preferencias.

La vista inicial está en español y modo cómodo. El atributo `lang` del componente identifica el idioma visible. `data-densidad="compacta"` reduce el relleno de las filas y del panel, los márgenes y la separación de los botones. Volver a `comoda` restaura los espacios habituales. Los cambios también traducen las etiquetas accesibles, los avisos ya visibles y el resumen del último pedido. Se conservan los nombres del catálogo, el precio recibido con su descuento, la moneda de cada línea, la sesión y la opción de deshacer.

#### Prueba manual con un carrito ocupado

En la consola de la demo local, ejecutar este bloque. La función `preferencias` sirve también para alternar los modos durante la prueba.

```js
window.dispatchEvent(new CustomEvent('ucjc:descubrimiento:anadir-al-carrito@1', {
  detail: { productoId: 'demo-1', nombre: 'Taza UCJC', precio: 7.5, cantidad: 2 }
}));

function preferencias(idioma, densidad) {
  window.dispatchEvent(new CustomEvent('ucjc:identidad:preferencias-cambiadas@1', {
    detail: { idioma, densidad, momento: new Date().toISOString() }
  }));
}
preferencias('en', 'compacta');
```

Con el carrito inicialmente vacío y en EUR, se verán **Cart**, dos unidades de **Taza UCJC** y **€15.00**. Ejecutar `preferencias('es', 'comoda')` para recuperar **Carrito**, el espaciado inicial y **15,00 €**.

### Eventos emitidos

Al pulsar **Confirmar pedido** con sesión y productos, Compra emite `ucjc:compra:pedido-confirmado@2`. Desde `0.4.9`, se emite un pedido por moneda. Cada uno contiene `pedidoId`, `usuarioId`, `creadoEn`, `total`, `lineas` y `moneda`. Si las líneas contienen un único código de campaña, incluye también `campaña`. Cada línea conserva `productoId`, `nombre`, `precio` unitario en la moneda del pedido y `cantidad`. Cambiar las preferencias solo actualiza la presentación. [Contrato de pedido firmado](https://github.com/cesar-andress/tienda-ucjc-contratos/blob/main/eventos/ucjc-compra-pedido-confirmado%402.md)

### Conformidad visual (`ucjc-presentacion-campus@1`)

- Consumo estricto de los tokens `--ucjc-*` (marca, superficies, tipografía, radios y espaciados) con valores de reserva locales.
- Cero declaraciones `!important` y escape HTML en todos los datos dinámicos.

---

## 8. Estructura

- `src/main.js`: componente `<ucjc-compra>`, interfaz reactiva, ciclo de vida y bus de eventos.
- `src/preferencias.js`: validación del evento y textos del componente en español e inglés.
- `src/producto.js`: lógica de dominio del carrito, conversión monetaria BCE y persistencia en `localStorage`.
- `src/estilos.js`: hoja de estilos encapsulada conforme a `ucjc-presentacion-campus@1`.
- `test/compra.test.js`: batería de 66 tests de contratos de eventos, monedas, campañas y CSS.
- `demo/index.html`: página de demostración para pruebas locales.
- `vite.config.js`: configuración de compilación versionada (`v0.5.0/remote.js`).

---

## 9. Publicación y Versionado

La salida de Vite sigue la convención `v<versión>/remote.js`. Para esta entrega se propone `v0.5.0` por la incorporación de un contrato. La demo y el módulo compilado se incluyen en el commit junto con el índice de la raíz. Los despliegues anteriores de Pages proceden de `main`.

Tras la autorización de publicación:

1. Revisar la rama `feature/preferencias-compra`, ejecutar `npm test` y `npm run build` y comprobar que el commit contiene `v0.5.0/`.
2. Subir la rama, abrir el PR hacia `main` y fusionarlo tras su revisión. Comprobar en **Settings → Pages** que se publica `main` desde `/ (root)`.
3. Etiquetar el commit integrado como `v0.5.0` y subir esa etiqueta. La integración en `main` puede iniciar Pages antes de subir el tag.
4. Esperar al despliegue de Pages. Abrir la demo versionada, repetir la prueba manual y comprobar que el módulo responde en la URL de integración.

Direcciones de entrega tras el despliegue:

- **Web (demo):** https://dani84mol.github.io/tienda-ucjc-compra/
- **Módulo versionado (por tag):** `https://dani84mol.github.io/tienda-ucjc-compra/v0.5.0/remote.js`
