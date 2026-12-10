// Lógica de dominio de productos, líneas de carrito, monedas y persistencia para Compra C.

export const CLAVE_GUARDADO = 'ucjc-compra:carrito';
export const MAX_POR_LINEA = 99;

// La moneda NO se elige en Compra: la marca el catálogo con moneda-cambiada@1.
// El precio llega siempre en euros (anadir-al-carrito@1); para enseñarlo en la moneda del catálogo
// se convierte con el tipo de referencia del BCE (16/11/2026), redondeando hacia abajo: nunca de más.
export const MONEDAS = {
  EUR: { simbolo: '€', nombre: 'euros', tasa: 1 },
  USD: { simbolo: '$', nombre: 'dólares', tasa: 1.1014 },
  GBP: { simbolo: '£', nombre: 'libras', tasa: 0.8345 },
};

// ---------- Utilidades monetarias ----------
export const aCent = (euros) => Math.round(euros * 100);
export const deCent = (cent) => cent / 100;
export const enMoneda = (precioEur, moneda) => Math.floor(aCent(precioEur) * MONEDAS[moneda].tasa + 1e-9);
export function importe(cent, moneda = 'EUR', idioma = 'es') {
  const valor = deCent(cent).toFixed(2);
  const simbolo = MONEDAS[moneda].simbolo;
  return idioma === 'en' ? `${simbolo}${valor}` : `${valor.replace('.', ',')} ${simbolo}`;
}

export function nuevoPedidoId() {
  const fecha = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const azar = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2))
    .replaceAll('-', '')
    .slice(0, 6)
    .toUpperCase();
  return `PED-${fecha}-${azar}`;
}

// ---------- Líneas del carrito ----------
// Una línea = producto + moneda + campaña. Si cambia cualquiera de las tres, es otra línea.
export const claveLinea = (l) => `${l.productoId}|${l.moneda}|${l.campana ?? ''}`;

// Valida el detail de anadir-al-carrito@1 (solo sus 4 campos).
export function productoValido(d) {
  if (!d || typeof d !== 'object') return null;
  const productoId = d.productoId == null ? '' : String(d.productoId).trim();
  const nombre = typeof d.nombre === 'string' ? d.nombre.trim() : '';
  const precio = Number(d.precio);
  const cantidad = Number(d.cantidad);
  if (!productoId || !nombre) return null;
  if (!Number.isFinite(precio) || precio < 0) return null;
  if (!Number.isInteger(cantidad) || cantidad < 1) return null;
  return { productoId, nombre, precio, cantidad };
}

// Valida una línea guardada (producto + moneda + campaña).
export function lineaGuardada(d) {
  const p = productoValido(d);
  if (!p) return null;
  const moneda = d.moneda in MONEDAS ? d.moneda : 'EUR';
  const campana = typeof d.campana === 'string' && d.campana ? d.campana : null;
  const etiqueta = campana && typeof d.etiqueta === 'string' && d.etiqueta ? d.etiqueta : campana;
  return { ...p, moneda, campana, etiqueta };
}

export function claveStorageUsuario(usuarioId = null) {
  const id = usuarioId != null && String(usuarioId).trim() !== '' ? String(usuarioId).trim() : 'invitado';
  return `${CLAVE_GUARDADO}:${id}`;
}

export function fusionarLineas(destino, origen) {
  const resultado = destino.map((l) => ({ ...l }));
  for (const linea of origen) {
    const existente = resultado.find((x) => claveLinea(x) === claveLinea(linea));
    if (existente) {
      existente.cantidad = Math.min(MAX_POR_LINEA, existente.cantidad + linea.cantidad);
    } else {
      resultado.push({ ...linea, cantidad: Math.min(MAX_POR_LINEA, linea.cantidad) });
    }
  }
  return resultado;
}

export const guardado = {
  leer(usuarioId = null) {
    try {
      const clave = claveStorageUsuario(usuarioId);
      let crudo = localStorage.getItem(clave);

      // Migración retrocompatible desde la clave única antigua 'ucjc-compra:carrito'
      if (crudo == null && !usuarioId) {
        const legado = localStorage.getItem(CLAVE_GUARDADO);
        if (legado != null) {
          crudo = legado;
          localStorage.setItem(clave, legado);
          localStorage.removeItem(CLAVE_GUARDADO);
        }
      }

      const datos = JSON.parse(crudo || '[]');
      return Array.isArray(datos) ? datos.map(lineaGuardada).filter(Boolean) : [];
    } catch {
      return [];
    }
  },
  escribir(lineas, usuarioId = null) {
    try {
      localStorage.setItem(claveStorageUsuario(usuarioId), JSON.stringify(lineas));
    } catch {
      /* sin almacenamiento: el carrito vive solo en memoria */
    }
  },
};
