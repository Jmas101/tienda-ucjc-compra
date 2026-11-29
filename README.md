# Tienda UCJC - Compra (Variante C)

Repositorio del micro-frontend de **Compra** para el proyecto conjunto *Tienda UCJC*.

---

## 1. Información del Equipo

- **Pieza:** Compra — Variante C (Carrito, gestión de unidades, multimoneda, campañas y confirmación de pedido).
- **Custom Element:** `<ucjc-compra>`
- **Versión actual:** `0.4.2`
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
- Vite (empaquetado de librería ES Module en `v0.4.2/remote.js`).
- Vitest y JSDOM para pruebas unitarias, de contratos y de conformidad CSS.
- GitHub Actions y GitHub Pages para publicación y versionado.

---

## 4. Ejecución local

Desde la carpeta del proyecto:

    npm ci
    npm run dev

Abrir la dirección que indique Vite en la terminal.

---

## 5. Pruebas, compilación y comprobación

    # Ejecutar suite completa de 38 tests (Vitest + JSDOM)
    npm test

    # Generar el bundle de integración versionado (v0.4.2/remote.js)
    npm run build
    npm run preview

La compilación genera la carpeta `v0.4.2/` con el módulo de integración `v0.4.2/remote.js` y la página de demostración lista para su despliegue.

---

## 6. Integración

Cargar el módulo e incluir el Custom Element apuntando a la versión fijada `v0.4.2`:

    <ucjc-compra></ucjc-compra>
    <script type="module" src="https://dani84mol.github.io/tienda-ucjc-compra/v0.4.2/remote.js"></script>

---

## 7. Contratos de Eventos y Presentación

El componente se comunica a través del bus oficial del shell (`window.ucjcCampus` versión `'1'`), manteniendo respaldo automático sobre `window` (`CustomEvent`) para ejecución aislada y liberando todos sus listeners en `disconnectedCallback()`.

### Eventos escuchados

1. **`ucjc:descubrimiento:anadir-al-carrito@1`**: valida los 4 campos obligatorios (`productoId`, `nombre`, `precio`, `cantidad`) e incorpora el artículo al carrito asociándolo a la moneda y campaña activas en ese momento.
2. **`ucjc:identidad:sesion-cambiada@1`**: vincula la confirmación al `usuario.id` autenticado y limpia el resumen de pedido previo al cambiar o cerrar sesión.
3. **`ucjc:descubrimiento:campana-cambiada@1`**: muestra el banner informativo de campaña activa y etiqueta las nuevas líneas añadidas.
4. **`ucjc:descubrimiento:moneda-cambiada@1`**: actualiza la divisa en la que entran los siguientes productos añadidos desde el catálogo.

### Eventos emitidos

- **`ucjc:compra:pedido-confirmado@1`**  
  Se emite al pulsar **Confirmar pedido** con sesión iniciada y carrito con artículos. Contiene estrictamente los 5 campos canónicos del contrato (`total` calculado en céntimos enteros en euros para evitar errores de coma flotante):

      {
        "pedidoId": "ped-1732819200000-a1b2c",
        "usuarioId": "usr-001",
        "creadoEn": "2026-11-28T18:40:00.000Z",
        "total": 45.98,
        "lineas": [
          {
            "productoId": "prod-101",
            "nombre": "Camiseta Técnica UCJC",
            "precio": 22.99,
            "cantidad": 2
          }
        ]
      }

### Conformidad visual (`ucjc-presentacion-campus@1`)

- Consumo estricto de los tokens `--ucjc-*` (marca, superficies, tipografía, radios y espaciados) con valores de reserva locales.
- Cero declaraciones `!important` y escape HTML en todos los datos dinámicos.

---

## 8. Estructura

- `src/main.js`: componente `<ucjc-compra>`, interfaz reactiva, ciclo de vida y bus de eventos.
- `src/producto.js`: lógica de dominio del carrito, conversión monetaria BCE y persistencia en `localStorage`.
- `src/estilos.js`: hoja de estilos encapsulada conforme a `ucjc-presentacion-campus@1`.
- `test/compra.test.js`: batería de 38 tests de contratos de eventos, monedas, campañas y CSS.
- `demo/index.html`: página de demostración para pruebas locales.
- `vite.config.js`: configuración de compilación versionada (`v0.4.2/remote.js`).

---

## 9. Publicación y Versionado

El despliegue se publica en GitHub Pages manteniendo el historial de versiones:

- **Web (demo):** https://dani84mol.github.io/tienda-ucjc-compra/
- **Módulo versionado (por tag):** `https://dani84mol.github.io/tienda-ucjc-compra/v0.4.2/remote.js`