// El contrato usa códigos de idioma cortos y una fecha/hora ISO 8601.
const fechaHora = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?$/;

export function preferenciasValidas(detail) {
  if (!detail || typeof detail !== 'object' || Array.isArray(detail)) return false;
  const campos = Object.keys(detail);
  if (campos.length !== 3 || !['idioma', 'densidad', 'momento'].every(c => campos.includes(c))) return false;
  const { idioma, densidad, momento } = detail;
  if (typeof idioma !== 'string' || !/^[a-z]{2,3}$/i.test(idioma)) return false;
  if (densidad !== 'comoda' && densidad !== 'compacta') return false;
  const fecha = typeof momento === 'string' && fechaHora.exec(momento)?.[1];
  if (!fecha || !Number.isFinite(Date.parse(momento))) return false;
  // Date.parse puede normalizar fechas imposibles, como el 30 de febrero.
  return new Date(fecha).toISOString().slice(0, 10) === fecha;
}

export const textos = {
  es: {
    titulo: 'UCJC Compra', carrito: 'Carrito', sesion: 'Sesión', sinSesion: 'Sin sesión',
    confirmar: 'Confirmar', confirmarPedido: 'Confirmar pedido', progreso: 'Progreso de la compra',
    catalogo: 'Precios y moneda según el catálogo. Un mismo producto en otra moneda o en campaña aparece en una línea aparte.',
    producto: 'Producto', cantidad: 'Cantidad', subtotal: 'Subtotal', acciones: 'Acciones', unidad: 'ud.',
    quitar: 'Quitar', vaciar: 'Vaciar', deshacer: 'Deshacer',
    menos: n => `Quitar una unidad de ${n}`, mas: n => `Añadir una unidad de ${n}`,
    cantidadDe: n => `Cantidad de ${n}`, quitarDelCarrito: n => `Quitar ${n} del carrito`,
    vacio: 'Tu carrito está vacío. Añade productos desde el catálogo.',
    faltaProducto: 'El carrito está vacío: añade un producto del catálogo para poder confirmar.',
    faltaSesion: 'Inicia sesión en Identidad para confirmar el pedido.',
    articulos: n => `${n} artículo${n === 1 ? '' : 's'}`, enCarrito: 'en el carrito', en: 'en',
    monedas: { EUR: 'euros', USD: 'dólares', GBP: 'libras' },
    total: 'Total a pagar', pagado: 'Total pagado',
    separado: 'Cada moneda se paga por separado: sus importes no se suman entre sí.',
    activos: 'Artículos con descuento de campaña', activo: 'activo',
    descuento: 'Los productos que añadas ahora llevan el descuento de la campaña.',
    ultimoPedido: 'Último pedido confirmado', confirmado: 'Pedido confirmado',
    avisoPedido: (id, suma) => `Pedido ${id} confirmado (${suma})`,
    maximo: (max, n) => `Máximo ${max} unidades de «${n}»`, anadido: n => `Añadido: ${n}`,
    quitado: n => `Quitado: ${n}`, vaciado: 'Carrito vaciado.', recuperado: 'Carrito recuperado.',
    inicioCampana: n => `${n} activado: lo que añadas ahora lleva su descuento.`,
    finCampana: n => `${n} ha terminado.`,
  },
  en: {
    titulo: 'UCJC Checkout', carrito: 'Cart', sesion: 'Account', sinSesion: 'Signed out',
    confirmar: 'Confirm', confirmarPedido: 'Confirm order', progreso: 'Checkout progress',
    catalogo: 'Prices and currencies come from the catalogue. The same product appears on a separate line when its currency or promotion changes.',
    producto: 'Product', cantidad: 'Quantity', subtotal: 'Subtotal', acciones: 'Actions', unidad: 'unit',
    quitar: 'Remove', vaciar: 'Empty cart', deshacer: 'Undo',
    menos: n => `Remove one unit of ${n}`, mas: n => `Add one unit of ${n}`,
    cantidadDe: n => `Quantity of ${n}`, quitarDelCarrito: n => `Remove ${n} from the cart`,
    vacio: 'Your cart is empty. Add products from the catalogue.',
    faltaProducto: 'Your cart is empty. Add a product from the catalogue to confirm your order.',
    faltaSesion: 'Sign in through Identity to confirm your order.',
    articulos: n => `${n} item${n === 1 ? '' : 's'}`, enCarrito: 'in the cart', en: 'in',
    monedas: { EUR: 'euros', USD: 'US dollars', GBP: 'pounds' },
    total: 'Total due', pagado: 'Total paid',
    separado: 'Each currency is paid separately. Amounts in different currencies are shown separately.',
    activos: 'Items with a promotional discount', activo: 'active',
    descuento: 'Products you add now receive the promotional discount.',
    ultimoPedido: 'Last confirmed order', confirmado: 'Order confirmed',
    avisoPedido: (id, suma) => `Order ${id} confirmed (${suma})`,
    maximo: (max, n) => `Maximum of ${max} units of “${n}”`, anadido: n => `Added: ${n}`,
    quitado: n => `Removed: ${n}`, vaciado: 'Cart emptied.', recuperado: 'Cart restored.',
    inicioCampana: n => `${n} is active. Products you add now receive the discount.`,
    finCampana: n => `${n} has ended.`,
  },
};
