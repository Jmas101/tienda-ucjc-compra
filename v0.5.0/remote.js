// src/preferencias.js
var e = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?$/;
function t(t) {
	if (!t || typeof t != "object" || Array.isArray(t)) return !1;
	let n = Object.keys(t);
	if (n.length !== 3 || ![
		"idioma",
		"densidad",
		"momento"
	].every((e) => n.includes(e))) return !1;
	let { idioma: r, densidad: i, momento: a } = t;
	if (typeof r != "string" || !/^[a-z]{2,3}$/i.test(r) || i !== "comoda" && i !== "compacta") return !1;
	let o = typeof a == "string" && e.exec(a)?.[1];
	return !o || !Number.isFinite(Date.parse(a)) ? !1 : new Date(o).toISOString().slice(0, 10) === o;
}
var n = {
	es: {
		titulo: "UCJC Compra",
		carrito: "Carrito",
		sesion: "Sesión",
		sinSesion: "Sin sesión",
		confirmar: "Confirmar",
		confirmarPedido: "Confirmar pedido",
		progreso: "Progreso de la compra",
		catalogo: "Precios y moneda según el catálogo. Un mismo producto en otra moneda o en campaña aparece en una línea aparte.",
		producto: "Producto",
		cantidad: "Cantidad",
		subtotal: "Subtotal",
		acciones: "Acciones",
		unidad: "ud.",
		quitar: "Quitar",
		vaciar: "Vaciar",
		deshacer: "Deshacer",
		menos: (e) => `Quitar una unidad de ${e}`,
		mas: (e) => `Añadir una unidad de ${e}`,
		cantidadDe: (e) => `Cantidad de ${e}`,
		quitarDelCarrito: (e) => `Quitar ${e} del carrito`,
		vacio: "Tu carrito está vacío. Añade productos desde el catálogo.",
		faltaProducto: "El carrito está vacío: añade un producto del catálogo para poder confirmar.",
		faltaSesion: "Inicia sesión en Identidad para confirmar el pedido.",
		articulos: (e) => `${e} artículo${e === 1 ? "" : "s"}`,
		enCarrito: "en el carrito",
		en: "en",
		monedas: {
			EUR: "euros",
			USD: "dólares",
			GBP: "libras"
		},
		total: "Total a pagar",
		pagado: "Total pagado",
		separado: "Cada moneda se paga por separado: sus importes no se suman entre sí.",
		activos: "Artículos con descuento de campaña",
		activo: "activo",
		descuento: "Los productos que añadas ahora llevan el descuento de la campaña.",
		ultimoPedido: "Último pedido confirmado",
		confirmado: "Pedido confirmado",
		avisoPedido: (e, t) => `Pedido ${e} confirmado (${t})`,
		maximo: (e, t) => `Máximo ${e} unidades de «${t}»`,
		anadido: (e) => `Añadido: ${e}`,
		quitado: (e) => `Quitado: ${e}`,
		vaciado: "Carrito vaciado.",
		recuperado: "Carrito recuperado.",
		inicioCampana: (e) => `${e} activado: lo que añadas ahora lleva su descuento.`,
		finCampana: (e) => `${e} ha terminado.`
	},
	en: {
		titulo: "UCJC Checkout",
		carrito: "Cart",
		sesion: "Account",
		sinSesion: "Signed out",
		confirmar: "Confirm",
		confirmarPedido: "Confirm order",
		progreso: "Checkout progress",
		catalogo: "Prices and currencies come from the catalogue. The same product appears on a separate line when its currency or promotion changes.",
		producto: "Product",
		cantidad: "Quantity",
		subtotal: "Subtotal",
		acciones: "Actions",
		unidad: "unit",
		quitar: "Remove",
		vaciar: "Empty cart",
		deshacer: "Undo",
		menos: (e) => `Remove one unit of ${e}`,
		mas: (e) => `Add one unit of ${e}`,
		cantidadDe: (e) => `Quantity of ${e}`,
		quitarDelCarrito: (e) => `Remove ${e} from the cart`,
		vacio: "Your cart is empty. Add products from the catalogue.",
		faltaProducto: "Your cart is empty. Add a product from the catalogue to confirm your order.",
		faltaSesion: "Sign in through Identity to confirm your order.",
		articulos: (e) => `${e} item${e === 1 ? "" : "s"}`,
		enCarrito: "in the cart",
		en: "in",
		monedas: {
			EUR: "euros",
			USD: "US dollars",
			GBP: "pounds"
		},
		total: "Total due",
		pagado: "Total paid",
		separado: "Each currency is paid separately. Amounts in different currencies are shown separately.",
		activos: "Items with a promotional discount",
		activo: "active",
		descuento: "Products you add now receive the promotional discount.",
		ultimoPedido: "Last confirmed order",
		confirmado: "Order confirmed",
		avisoPedido: (e, t) => `Order ${e} confirmed (${t})`,
		maximo: (e, t) => `Maximum of ${e} units of “${t}”`,
		anadido: (e) => `Added: ${e}`,
		quitado: (e) => `Removed: ${e}`,
		vaciado: "Cart emptied.",
		recuperado: "Cart restored.",
		inicioCampana: (e) => `${e} is active. Products you add now receive the discount.`,
		finCampana: (e) => `${e} has ended.`
	}
}, r = "\n  :host {\n    display: block;\n    font-family: var(--ucjc-font-sans, \"Segoe UI\", sans-serif);\n    font-size: 1rem;\n    line-height: 1.5;\n    color: var(--ucjc-ink, #1a242c);\n  }\n  * { box-sizing: border-box; }\n\n  header {\n    background: var(--ucjc-brand, #0b3d4a);\n    color: var(--ucjc-panel, #fbfcfb);\n    padding: var(--ucjc-space, 0.75rem) var(--ucjc-space-lg, 1.25rem);\n    display: flex; justify-content: space-between; align-items: center;\n    gap: var(--ucjc-space, 0.75rem); flex-wrap: wrap;\n  }\n  header h1 {\n    margin: 0; font-size: 1.25rem;\n    font-family: var(--ucjc-font-display, Georgia, serif);\n    display: flex; align-items: center; gap: 0.5rem;\n  }\n  .contador {\n    font-family: var(--ucjc-font-sans, \"Segoe UI\", sans-serif);\n    font-size: 0.8rem; font-weight: 700; padding: 0 0.55rem; border-radius: 999px;\n    background: var(--ucjc-panel, #fbfcfb); color: var(--ucjc-brand, #0b3d4a);\n  }\n  .chip {\n    font-size: 0.8rem; font-weight: 700; padding: 0.15rem 0.6rem; border-radius: 999px;\n    background: var(--ucjc-panel, #fbfcfb); color: var(--ucjc-leaf, #2f6f4e);\n    max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\n  }\n  .chip.sin { color: var(--ucjc-warn, #8a3a3a); }\n\n  .campana {\n    display: flex; align-items: center; gap: var(--ucjc-space, 0.75rem); flex-wrap: wrap;\n    padding: var(--ucjc-space, 0.75rem) var(--ucjc-space-lg, 1.25rem);\n    background: var(--ucjc-brand-bright, #146b7a); color: var(--ucjc-panel, #fbfcfb);\n    font-weight: 700;\n  }\n  .campana small { font-weight: 400; }\n\n  main { max-width: var(--ucjc-max, 72rem); margin: var(--ucjc-space-lg, 1.25rem) auto; padding: 0 var(--ucjc-space, 0.75rem); }\n  .contenido { max-width: 44rem; margin: 0 auto; }\n\n  ol.pasos { display: flex; gap: 0.4rem; list-style: none; padding: 0; margin: 0 0 var(--ucjc-space, 0.75rem); font-size: 0.8rem; }\n  ol.pasos li {\n    flex: 1; text-align: center; padding: 0.25rem; border-radius: var(--ucjc-radius, 6px);\n    background: var(--ucjc-mist, #e6ece8); color: var(--ucjc-muted, #5a6a76);\n  }\n  ol.pasos li.hecho { background: var(--ucjc-brand, #0b3d4a); color: var(--ucjc-panel, #fbfcfb); font-weight: 700; }\n\n  h2 { font-family: var(--ucjc-font-display, Georgia, serif); font-size: 1.25rem; margin: 0 0 0.25rem; }\n  .sub { margin: 0 0 var(--ucjc-space, 0.75rem); color: var(--ucjc-muted, #5a6a76); font-size: 0.9rem; }\n\n  .box {\n    background: var(--ucjc-panel, #fbfcfb);\n    border: 1px solid var(--ucjc-edge, #c9d3cd);\n    border-radius: var(--ucjc-radius, 6px);\n    padding: var(--ucjc-space-lg, 1.25rem);\n  }\n  .lista { max-height: 20rem; overflow-y: auto; border-bottom: 1px solid var(--ucjc-mist, #e6ece8); }\n  table { width: 100%; border-collapse: collapse; }\n  th {\n    position: sticky; top: 0; z-index: 1; text-align: left; font-size: 0.8rem; padding: 0.4rem 0.25rem;\n    background: var(--ucjc-panel, #fbfcfb); color: var(--ucjc-muted, #5a6a76);\n    border-bottom: 1px solid var(--ucjc-edge, #c9d3cd);\n  }\n  td { padding: 0.5rem 0.25rem; border-bottom: 1px solid var(--ucjc-mist, #e6ece8); vertical-align: middle; }\n  .r { text-align: right; }\n  .ud { display: block; font-size: 0.75rem; color: var(--ucjc-muted, #5a6a76); }\n  .etiquetas { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-top: 0.2rem; }\n  .etiqueta {\n    font-size: 0.7rem; font-weight: 700; padding: 0.05rem 0.45rem; border-radius: 999px;\n    border: 1px solid var(--ucjc-edge, #c9d3cd); color: var(--ucjc-muted, #5a6a76);\n  }\n  .etiqueta.bf { background: var(--ucjc-brand-bright, #146b7a); border-color: var(--ucjc-brand-bright, #146b7a); color: var(--ucjc-panel, #fbfcfb); }\n\n  .cant { display: inline-flex; align-items: center; gap: 0.4rem; }\n  .cant output { min-width: 1.5em; text-align: center; font-variant-numeric: tabular-nums; }\n  .cant button { width: 2rem; height: 2rem; padding: 0; border-radius: 50%; font-size: 1.05rem; line-height: 1; }\n  .quitar { padding: 0.2rem 0.55rem; font-size: 0.8rem; }\n  .vacio { color: var(--ucjc-muted, #5a6a76); font-style: italic; text-align: center; padding: var(--ucjc-space-lg, 1.25rem) 0.25rem; }\n\n  .totales { margin: var(--ucjc-space, 0.75rem) 0; }\n  .total { display: flex; justify-content: space-between; align-items: baseline; margin: 0.3rem 0; font-size: 0.95rem; }\n  .total small { color: var(--ucjc-muted, #5a6a76); font-size: 0.85rem; }\n  .total.final { font-size: 1.15rem; padding-top: 0.4rem; border-top: 1px solid var(--ucjc-mist, #e6ece8); }\n\n  .row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }\n  button {\n    font: inherit; font-size: 0.95rem; cursor: pointer;\n    padding: 0.5rem var(--ucjc-space, 0.75rem);\n    border: 1px solid var(--ucjc-edge, #c9d3cd); border-radius: var(--ucjc-radius, 6px);\n    background: var(--ucjc-mist, #e6ece8); color: var(--ucjc-ink, #1a242c);\n    transition: background-color 0.15s var(--ucjc-ease, ease);\n  }\n  button:hover:not(:disabled) { background: var(--ucjc-fog, #f3f6f4); }\n  button.main {\n    margin-left: auto; font-weight: 700;\n    background: var(--ucjc-brand-bright, #146b7a); border-color: var(--ucjc-brand-bright, #146b7a);\n    color: var(--ucjc-panel, #fbfcfb);\n  }\n  button.main:hover:not(:disabled) { background: var(--ucjc-brand, #0b3d4a); }\n  button.enlace { background: none; border: none; padding: 0 0.25rem; color: var(--ucjc-brand-bright, #146b7a); text-decoration: underline; font-weight: 700; }\n  button:disabled { cursor: not-allowed; opacity: 0.55; }\n  button:focus-visible { outline: 3px solid var(--ucjc-brand-bright, #146b7a); outline-offset: 2px; }\n\n  .motivo { margin: var(--ucjc-space, 0.75rem) 0 0; font-size: 0.9rem; color: var(--ucjc-warn, #8a3a3a); text-align: right; }\n  .ok { margin: var(--ucjc-space, 0.75rem) 0 0; font-size: 0.9rem; color: var(--ucjc-leaf, #2f6f4e); min-height: 1.2em; }\n  .ok.aviso { color: var(--ucjc-warn, #8a3a3a); }\n\n  .resumen {\n    margin-top: var(--ucjc-space-lg, 1.25rem); padding: var(--ucjc-space, 0.75rem) var(--ucjc-space-lg, 1.25rem);\n    background: var(--ucjc-fog, #f3f6f4);\n    border: 1px solid var(--ucjc-leaf, #2f6f4e); border-radius: var(--ucjc-radius, 6px);\n  }\n  .resumen h3 { margin: 0 0 0.4rem; font-family: var(--ucjc-font-display, Georgia, serif); font-size: 1rem; color: var(--ucjc-leaf, #2f6f4e); }\n  .resumen p { margin: 0 0 0.5rem; font-size: 0.9rem; color: var(--ucjc-muted, #5a6a76); }\n  .resumen ul { margin: 0 0 0.5rem; padding-left: 1.1rem; font-size: 0.9rem; }\n\n  :host([data-densidad=\"compacta\"]) header,\n  :host([data-densidad=\"compacta\"]) .campana,\n  :host([data-densidad=\"compacta\"]) .box,\n  :host([data-densidad=\"compacta\"]) .resumen { padding: 0.4rem var(--ucjc-space, 0.75rem); }\n  :host([data-densidad=\"compacta\"]) main,\n  :host([data-densidad=\"compacta\"]) .totales { margin-block: 0.4rem; }\n  :host([data-densidad=\"compacta\"]) .pasos,\n  :host([data-densidad=\"compacta\"]) .sub { margin-bottom: 0.35rem; }\n  :host([data-densidad=\"compacta\"]) td,\n  :host([data-densidad=\"compacta\"]) th { padding-block: 0.125rem; }\n  :host([data-densidad=\"compacta\"]) .row,\n  :host([data-densidad=\"compacta\"]) .cant { gap: 0.25rem; }\n  :host([data-densidad=\"compacta\"]) .row button { padding-block: 0.25rem; }\n  :host([data-densidad=\"compacta\"]) .cant button { width: 1.75rem; height: 1.75rem; }\n  :host([data-densidad=\"compacta\"]) .ok,\n  :host([data-densidad=\"compacta\"]) .motivo,\n  :host([data-densidad=\"compacta\"]) .resumen { margin-top: 0.35rem; }\n\n  @media (max-width: 520px) {\n    table, tbody, tr, td { display: block; width: 100%; }\n    :host([data-densidad=\"compacta\"]) tr { padding-block: 0.2rem; row-gap: 0.1rem; }\n    :host([data-densidad=\"compacta\"]) td { padding-block: 0; }\n    tr.cabecera { display: none; }\n    tr { display: grid; grid-template-columns: 1fr auto; gap: 0.25rem 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--ucjc-mist, #e6ece8); }\n    td { border: none; padding: 0.1rem 0; }\n    td.r { text-align: left; }\n    td.subtotal, td.acciones { text-align: right; }\n    button.main { width: 100%; margin-left: 0; }\n  }\n", i = "ucjc-compra:carrito", a = {
	EUR: {
		simbolo: "€",
		nombre: "euros",
		tasa: 1
	},
	USD: {
		simbolo: "$",
		nombre: "dólares",
		tasa: 1.1014
	},
	GBP: {
		simbolo: "£",
		nombre: "libras",
		tasa: .8345
	}
}, o = (e) => Math.round(e * 100), s = (e) => e / 100, c = (e, t) => Math.floor(o(e) * a[t].tasa + 1e-9);
function l(e, t = "EUR", n = "es") {
	let r = s(e).toFixed(2), i = a[t].simbolo;
	return n === "en" ? `${i}${r}` : `${r.replace(".", ",")} ${i}`;
}
function u() {
	return `PED-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replaceAll("-", "")}-${(globalThis.crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)).replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}
var d = (e) => `${e.productoId}|${e.moneda}|${e.campana ?? ""}`;
function f(e) {
	if (!e || typeof e != "object") return null;
	let t = e.productoId == null ? "" : String(e.productoId).trim(), n = typeof e.nombre == "string" ? e.nombre.trim() : "", r = Number(e.precio), i = Number(e.cantidad);
	return !t || !n || !Number.isFinite(r) || r < 0 || !Number.isInteger(i) || i < 1 ? null : {
		productoId: t,
		nombre: n,
		precio: r,
		cantidad: i
	};
}
function p(e) {
	let t = f(e);
	if (!t) return null;
	let n = e.moneda in a ? e.moneda : "EUR", r = typeof e.campana == "string" && e.campana ? e.campana : null, i = r && typeof e.etiqueta == "string" && e.etiqueta ? e.etiqueta : r;
	return {
		...t,
		moneda: n,
		campana: r,
		etiqueta: i
	};
}
function m(e = null) {
	return `${i}:${e != null && String(e).trim() !== "" ? String(e).trim() : "invitado"}`;
}
function h(e, t) {
	let n = e.map((e) => ({ ...e }));
	for (let e of t) {
		let t = n.find((t) => d(t) === d(e));
		t ? t.cantidad = Math.min(99, t.cantidad + e.cantidad) : n.push({
			...e,
			cantidad: Math.min(99, e.cantidad)
		});
	}
	return n;
}
var g = {
	leer(e = null) {
		try {
			let t = m(e), n = localStorage.getItem(t);
			if (n == null && !e) {
				let e = localStorage.getItem(i);
				e != null && (n = e, localStorage.setItem(t, e), localStorage.removeItem(i));
			}
			let r = JSON.parse(n || "[]");
			return Array.isArray(r) ? r.map(p).filter(Boolean) : [];
		} catch {
			return [];
		}
	},
	escribir(e, t = null) {
		try {
			localStorage.setItem(m(t), JSON.stringify(e));
		} catch {}
	}
}, _ = "ucjc:descubrimiento:anadir-al-carrito@1", v = "ucjc:identidad:sesion-cambiada@1", y = "ucjc:descubrimiento:campana-cambiada@1", b = "ucjc:descubrimiento:moneda-cambiada@1", x = "ucjc:identidad:preferencias-cambiadas@1", S = "ucjc:compra:pedido-confirmado@2", C = !0, w = (e) => String(e).replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), T = (e, t) => new Date(e).toLocaleTimeString(t, {
	hour: "2-digit",
	minute: "2-digit"
}), E = () => globalThis.window?.ucjcCampus?.version === "1" ? window.ucjcCampus : null;
function D(e, t) {
	let n = E();
	return n ? n.escuchar(e, t) : (window.addEventListener(e, t), () => window.removeEventListener(e, t));
}
function O(e, t) {
	let n = E();
	n ? n.emitir(e, t) : window.dispatchEvent(new CustomEvent(e, { detail: t }));
}
var k = class extends HTMLElement {
	#e = g.leer(null);
	#t = null;
	#n = null;
	#r = "EUR";
	#i = null;
	#a = null;
	#o = null;
	#s = [];
	#c = "es";
	#l = "comoda";
	get #u() {
		return this.#t?.id ?? null;
	}
	#d = (e) => {
		let t = f(e.detail);
		if (!t) {
			console.warn(`[compra] ${_} con datos que no cumplen el contrato; se ignora`, e.detail);
			return;
		}
		let n = {
			...t,
			moneda: this.#r,
			campana: this.#n?.codigo ?? null,
			etiqueta: this.#n?.etiqueta ?? null
		}, r = this.#e.find((e) => d(e) === d(n)), i = r ? r.cantidad : 0, a = Math.min(99, i + n.cantidad);
		r ? r.cantidad = a : this.#e.push({
			...n,
			cantidad: a
		}), this.#a = null;
		let o = a < i + n.cantidad;
		this.#E((e) => o ? e.maximo(99, n.nombre) : e.anadido(n.nombre + (n.etiqueta ? ` (${n.etiqueta})` : "")), o ? "aviso" : "ok");
	};
	#f = (e) => {
		let t = e.detail || {}, n = this.#u, r = t.autenticado === !0 && t.usuario && t.usuario.id != null ? t.usuario : null;
		this.#t = r ? {
			id: String(r.id),
			email: r.email ?? "",
			nombre: r.nombre ?? ""
		} : null;
		let i = this.#u;
		if (n !== i) {
			if (this.#i = null, this.#o = null, this.#a = null, i) {
				let e = n === null ? this.#e : g.leer(null), t = g.leer(i);
				this.#e = h(t, e), e.length > 0 && g.escribir([], null), g.escribir(this.#e, i);
			} else n && g.escribir(this.#e, n), this.#e = g.leer(null);
		}
		this.#A();
	};
	#p = (e) => {
		let t = e.detail || {};
		if (typeof t.activa != "boolean" || typeof t.codigo != "string" || !t.codigo) {
			console.warn(`[compra] ${y} con datos que no cumplen el contrato; se ignora`, t);
			return;
		}
		let n = typeof t.etiqueta == "string" && t.etiqueta ? t.etiqueta : t.codigo, r = this.#n?.codigo ?? null;
		this.#n = t.activa ? {
			codigo: t.codigo,
			etiqueta: n
		} : null, r === (this.#n?.codigo ?? null) ? this.#A() : this.#E((e) => t.activa ? e.inicioCampana(n) : e.finCampana(n));
	};
	#m = (e) => {
		let t = e.detail?.moneda;
		t in a ? t !== this.#r && (this.#r = t, this.#A()) : console.warn(`[compra] ${b} con una moneda que no conocemos; se ignora`, e.detail);
	};
	#h = ({ detail: e }) => {
		t(e) && (console.info("[evento ucjc]", x, e), this.#c = e.idioma.toLowerCase() === "en" ? "en" : "es", this.#l = e.densidad, this.#A());
	};
	connectedCallback() {
		E() || console.warn("[compra] sin campus: se usan los valores de reserva y window.dispatchEvent"), this.shadowRoot || (this.attachShadow({ mode: "open" }), this.shadowRoot.addEventListener("click", (e) => this.#D(e))), this.#s.forEach((e) => e()), this.#s = [
			D(_, this.#d),
			D(v, this.#f),
			D(y, this.#p),
			D(b, this.#m),
			D(x, this.#h)
		], this.#A();
	}
	disconnectedCallback() {
		this.#s.forEach((e) => e()), this.#s = [];
	}
	#g(e = this.#e) {
		return e.reduce((e, t) => e + o(t.precio) * t.cantidad, 0);
	}
	#_(e, t = this.#e) {
		return t.filter((t) => t.moneda === e).reduce((t, n) => t + c(n.precio, e) * n.cantidad, 0);
	}
	#v(e = this.#e) {
		return Object.keys(a).filter((t) => e.some((e) => e.moneda === t));
	}
	#y() {
		return this.#e.reduce((e, t) => e + t.cantidad, 0);
	}
	#b() {
		return this.#e.length ? this.#u ? null : n[this.#c].faltaSesion : n[this.#c].faltaProducto;
	}
	#x() {
		if (this.#b()) return;
		let e = this.#e.map((e) => ({ ...e })), t = (/* @__PURE__ */ new Date()).toISOString(), n = u(), r = {
			pedidoId: n,
			usuarioId: this.#u,
			creadoEn: t,
			total: s(this.#g(e)),
			lineas: e.map(({ productoId: e, nombre: t, precio: n, cantidad: r }) => ({
				productoId: e,
				nombre: t,
				precio: n,
				cantidad: r
			}))
		};
		this.#e = [], this.#a = null, this.#o = {
			...r,
			detalle: e
		};
		{
			let r = this.#v(e);
			r.forEach((i) => {
				let a = e.filter((e) => e.moneda === i), o = r.length === 1 ? n : `${n}-${i}`;
				O(S, this.#S({
					pedidoId: o,
					usuarioId: this.#u,
					creadoEn: t
				}, a, i));
			});
		}
		this.#E((t) => {
			let r = this.#v(e).map((t) => this.#k(this.#_(t, e), t)).join(" · ");
			return t.avisoPedido(n, r);
		});
	}
	#S(e, t, n) {
		let r = [...new Set(t.map((e) => e.campana).filter(Boolean))], i = {
			pedidoId: e.pedidoId,
			usuarioId: e.usuarioId,
			creadoEn: e.creadoEn,
			moneda: n,
			total: s(n === "EUR" ? this.#g(t) : this.#_(n, t)),
			lineas: t.map(({ productoId: e, nombre: t, precio: r, cantidad: i }) => ({
				productoId: e,
				nombre: t,
				precio: n === "EUR" ? r : s(c(r, n)),
				cantidad: i
			}))
		};
		return r.length === 1 && (i.campaña = r[0]), i;
	}
	#C(e, t) {
		let n = this.#e.find((t) => d(t) === e);
		n && (t > 0 && n.cantidad >= 99 ? this.#E((e) => e.maximo(99, n.nombre), "aviso") : (n.cantidad += t, n.cantidad < 1 ? (this.#e = this.#e.filter((e) => e !== n), this.#E((e) => e.quitado(n.nombre))) : this.#E()));
	}
	#w() {
		this.#e.length && (this.#a = this.#e.map((e) => ({ ...e })), this.#e = [], this.#E((e) => e.vaciado));
	}
	#T() {
		this.#a && (this.#e = this.#a, this.#a = null, this.#E((e) => e.recuperado));
	}
	#E(e, t = "ok") {
		this.#i = e ? {
			texto: e,
			tipo: t
		} : null, g.escribir(this.#e, this.#u), this.#A();
	}
	#D(e) {
		let t = e.target.closest("button");
		t && !t.disabled && (t.dataset.a === "ok" ? this.#x() : t.dataset.a === "vaciar" ? this.#w() : t.dataset.a === "deshacer" ? this.#T() : t.dataset.mas ? this.#C(t.dataset.mas, 1) : t.dataset.menos ? this.#C(t.dataset.menos, -1) : t.dataset.quitar && this.#C(t.dataset.quitar, -Infinity));
	}
	#O(e) {
		let t = [];
		return e.campana && t.push(`<span class="etiqueta bf" data-campana="${w(e.campana)}">🏷️ ${w(e.etiqueta || e.campana)}</span>`), e.moneda !== "EUR" && t.push(`<span class="etiqueta" data-moneda-linea="${e.moneda}">${e.moneda}</span>`), t.length ? `<span class="etiquetas">${t.join("")}</span>` : "";
	}
	#k(e, t = "EUR") {
		return l(e, t, this.#c);
	}
	#A() {
		let e = this.shadowRoot;
		if (!e) return;
		this.lang = this.#c, this.dataset.densidad = this.#l;
		let t = n[this.#c], i = e.activeElement, a = i?.dataset ? Object.entries(i.dataset).map(([e, t]) => `[data-${e.replace(/[A-Z]/g, (e) => `-${e.toLowerCase()}`)}="${String(t).replace(/["\\]/g, "\\$&")}"]`).join("") : "", o = this.#b(), s = this.#e.length > 0, l = this.#y(), u = this.#t, f = this.#n, p = s ? this.#e.map((e) => {
			let n = w(e.nombre), r = w(d(e)), i = c(e.precio, e.moneda);
			return `<tr data-linea="${r}">
              <td>${n}
                <span class="ud">${this.#k(i, e.moneda)} / ${t.unidad}</span>
                ${this.#O(e)}
              </td>
              <td class="r"><span class="cant">
                <button type="button" data-menos="${r}" aria-label="${t.menos(n)}">−</button>
                <output aria-label="${t.cantidadDe(n)}">${e.cantidad}</output>
                <button type="button" data-mas="${r}" aria-label="${t.mas(n)}" ${e.cantidad >= 99 ? "disabled" : ""}>+</button>
              </span></td>
              <td class="r subtotal">${this.#k(i * e.cantidad, e.moneda)}</td>
              <td class="r acciones"><button type="button" class="quitar" data-quitar="${r}" aria-label="${t.quitarDelCarrito(n)}">${t.quitar}</button></td>
            </tr>`;
		}).join("") : `<tr><td colspan="4" class="vacio">${t.vacio}</td></tr>`, m = this.#v(), h = s ? m.map((e) => {
			let n = this.#e.filter((t) => t.moneda === e).reduce((e, t) => e + t.cantidad, 0);
			return `<p class="total final" data-total-moneda="${e}"><small>${t.articulos(n)} ${t.en} ${t.monedas[e]}</small><b>${t.total} ${t.en} ${t.monedas[e]}: <span data-total>${this.#k(this.#_(e), e)}</span></b></p>`;
		}).join("") + (m.length > 1 ? `<p class="sub" data-separado>${t.separado}</p>` : "") : `<p class="total final"><small>${t.articulos(0)}</small><b>${t.total}: <span data-total>${this.#k(0)}</span></b></p>`, g = this.#e.filter((e) => e.campana).reduce((e, t) => e + t.cantidad, 0), _ = this.#o, v = _ ? `<section class="resumen" aria-label="${t.ultimoPedido}">
          <h3>✅ ${t.confirmado}</h3>
          <p><b>${w(_.pedidoId)}</b> · ${T(_.creadoEn, this.#c)} · ${w(u?.email || _.usuarioId)}</p>
          <ul>${_.detalle.map((e) => `<li>${e.cantidad} × ${w(e.nombre)}${e.campana ? ` <b>(${w(e.etiqueta || e.campana)})</b>` : ""} — ${this.#k(c(e.precio, e.moneda) * e.cantidad, e.moneda)}</li>`).join("")}</ul>
          ${this.#v(_.detalle).map((e) => `<p class="total final" data-pagado="${e}"><span>${t.pagado} ${t.en} ${t.monedas[e]}</span><b>${this.#k(this.#_(e, _.detalle), e)}</b></p>`).join("")}
        </section>` : "";
		e.innerHTML = `
      <style>${r}</style>
      <header>
        <h1>${t.titulo}${l ? ` <span class="contador" aria-label="${t.articulos(l)} ${t.enCarrito}">${l}</span>` : ""}</h1>
        <span class="chip ${u ? "" : "sin"}" title="${u ? w(u.email) : ""}">${u ? `${t.sesion}: ${w(u.nombre || u.email || u.id)}` : t.sinSesion}</span>
      </header>
      ${f ? `<div class="campana" role="status" data-campana-activa="${w(f.codigo)}">🏷️ ${w(f.etiqueta)} ${t.activo} <small>${t.descuento}</small></div>` : ""}
      <main><div class="contenido">
        <ol class="pasos" aria-label="${t.progreso}">
          <li class="${s ? "hecho" : ""}">1. ${t.carrito}</li>
          <li class="${u ? "hecho" : ""}">2. ${t.sesion}</li>
          <li class="${o ? "" : "hecho"}">3. ${t.confirmar}</li>
        </ol>
        <h2>${t.carrito}</h2>
        <p class="sub">${t.catalogo}</p>
        <div class="box">
          <div class="lista"><table>
            <tr class="cabecera"><th>${t.producto}</th><th class="r">${t.cantidad}</th><th class="r">${t.subtotal}</th><th><span hidden>${t.acciones}</span></th></tr>
            ${p}
          </table></div>
          <div class="totales">
            ${g ? `<p class="total" data-en-campana><small>${t.activos}</small><span>${g}</span></p>` : ""}
            ${h}
          </div>
          <div class="row">
            <button type="button" data-a="vaciar" ${s ? "" : "disabled"}>${t.vaciar}</button>
            <button type="button" data-a="ok" class="main" ${o ? "disabled aria-describedby=\"motivo\"" : ""}>${t.confirmarPedido}</button>
          </div>
          ${o ? `<p id="motivo" class="motivo">${o}</p>` : ""}
          <p class="ok ${this.#i?.tipo === "aviso" ? "aviso" : ""}" role="status">${w(this.#i?.texto(t) ?? "")}${this.#a ? ` <button type="button" class="enlace" data-a="deshacer">${t.deshacer}</button>` : ""}</p>
        </div>
        ${v}
      </div></main>`, a && e.querySelector(a)?.focus();
	}
};
customElements.get("ucjc-compra") || customElements.define("ucjc-compra", k);
var A = {
	nombre: "compra",
	version: "0.5.0"
};
export { C as EMITIR_PEDIDO_V2, a as MONEDAS, A as default };
