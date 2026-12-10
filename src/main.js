// Compra C · <ucjc-compra>
// Cumple presentacion-campus@1: colores, tipografía, radios y espacios salen de --ucjc-* (con valor
// de reserva), sin la marca «important», y todo listener puesto en window se quita en disconnectedCallback.
import { preferenciasValidas, textos } from './preferencias.js';
import { ESTILOS } from './estilos.js';
import {
  MAX_POR_LINEA,
  MONEDAS,
  aCent,
  deCent,
  enMoneda,
  importe,
  nuevoPedidoId,
  claveLinea,
  productoValido,
  fusionarLineas,
  guardado,
} from './producto.js';

export { MONEDAS };

const EVT_ADD = 'ucjc:descubrimiento:anadir-al-carrito@1';
const EVT_SES = 'ucjc:identidad:sesion-cambiada@1';
const EVT_CAMPANA = 'ucjc:descubrimiento:campana-cambiada@1';
const EVT_MONEDA = 'ucjc:descubrimiento:moneda-cambiada@1';
const EVT_PREF = 'ucjc:identidad:preferencias-cambiadas@1';
const EVT_PED = 'ucjc:compra:pedido-confirmado@1';
const EVT_PED_V2 = 'ucjc:compra:pedido-confirmado@2';

// pedido-confirmado@2 está firmado y sustituye a @1.
export const EMITIR_PEDIDO_V2 = true;

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const hora = (iso, idioma) => new Date(iso).toLocaleTimeString(idioma, { hour: '2-digit', minute: '2-digit' });

// ---------- Campus (presentacion-campus@1) ----------
const campus = () => (globalThis.window?.ucjcCampus?.version === '1' ? window.ucjcCampus : null);

function escuchar(nombre, manejador) {
  const c = campus();
  if (c) return c.escuchar(nombre, manejador);
  window.addEventListener(nombre, manejador);
  return () => window.removeEventListener(nombre, manejador);
}

function emitir(nombre, detail) {
  const c = campus();
  if (c) c.emitir(nombre, detail);
  else window.dispatchEvent(new CustomEvent(nombre, { detail }));
}

class UcjcCompra extends HTMLElement {
  #lineas = guardado.leer(null);
  #usuario = null;
  #campana = null;
  #moneda = 'EUR';
  #flash = null;
  #deshacer = null;
  #ultimoPedido = null;
  #quitar = [];
  #idioma = 'es';
  #densidad = 'comoda';

  get #usuarioId() {
    return this.#usuario?.id ?? null;
  }

  // ---------- Escucha: anadir-al-carrito@1 ----------
  #onAdd = (e) => {
    const p = productoValido(e.detail);
    if (!p) {
      console.warn(`[compra] ${EVT_ADD} con datos que no cumplen el contrato; se ignora`, e.detail);
      return;
    }
    const nueva = {
      ...p,
      moneda: this.#moneda,
      campana: this.#campana?.codigo ?? null,
      etiqueta: this.#campana?.etiqueta ?? null,
    };
    const existente = this.#lineas.find((l) => claveLinea(l) === claveLinea(nueva));
    const actual = existente ? existente.cantidad : 0;
    const total = Math.min(MAX_POR_LINEA, actual + nueva.cantidad);
    if (existente) existente.cantidad = total;
    else this.#lineas.push({ ...nueva, cantidad: total });

    this.#deshacer = null;
    const tope = total < actual + nueva.cantidad;
    this.#avisar(
      t => tope ? t.maximo(MAX_POR_LINEA, nueva.nombre) : t.anadido(nueva.nombre + (nueva.etiqueta ? ` (${nueva.etiqueta})` : '')),
      tope ? 'aviso' : 'ok',
    );
  };

  // ---------- Escucha: sesion-cambiada@1 ----------
  #onSes = (e) => {
    const d = e.detail || {};
    const antes = this.#usuarioId;
    const u = d.autenticado === true && d.usuario && d.usuario.id != null ? d.usuario : null;
    this.#usuario = u ? { id: String(u.id), email: u.email ?? '', nombre: u.nombre ?? '' } : null;
    const ahora = this.#usuarioId;

    if (antes !== ahora) {
      this.#flash = null;
      this.#ultimoPedido = null;
      this.#deshacer = null;

      if (ahora) {
        const lineasInvitado = antes === null ? this.#lineas : guardado.leer(null);
        const lineasUsuario = guardado.leer(ahora);
        this.#lineas = fusionarLineas(lineasUsuario, lineasInvitado);
        if (lineasInvitado.length > 0) {
          guardado.escribir([], null);
        }
        guardado.escribir(this.#lineas, ahora);
      } else {
        if (antes) guardado.escribir(this.#lineas, antes);
        this.#lineas = guardado.leer(null);
      }
    }

    this.#pintar();
  };

  // ---------- Escucha: campana-cambiada@1 ----------
  #onCampana = (e) => {
    const d = e.detail || {};
    if (typeof d.activa !== 'boolean' || typeof d.codigo !== 'string' || !d.codigo) {
      console.warn(`[compra] ${EVT_CAMPANA} con datos que no cumplen el contrato; se ignora`, d);
      return;
    }
    const etiqueta = typeof d.etiqueta === 'string' && d.etiqueta ? d.etiqueta : d.codigo;
    const antes = this.#campana?.codigo ?? null;
    this.#campana = d.activa ? { codigo: d.codigo, etiqueta } : null;
    if (antes === (this.#campana?.codigo ?? null)) {
      this.#pintar();
      return;
    }
    this.#avisar(t => d.activa ? t.inicioCampana(etiqueta) : t.finCampana(etiqueta));
  };

  // ---------- Escucha: moneda-cambiada@1 ----------
  #onMoneda = (e) => {
    const m = e.detail?.moneda;
    if (!(m in MONEDAS)) {
      console.warn(`[compra] ${EVT_MONEDA} con una moneda que no conocemos; se ignora`, e.detail);
      return;
    }
    if (m === this.#moneda) return;
    this.#moneda = m;
    this.#pintar();
  };

  #onPreferencias = ({ detail }) => {
    if (!preferenciasValidas(detail)) return;
    console.info('[evento ucjc]', EVT_PREF, detail);
    this.#idioma = detail.idioma.toLowerCase() === 'en' ? 'en' : 'es';
    this.#densidad = detail.densidad;
    this.#pintar();
  };

  connectedCallback() {
    if (!campus()) console.warn('[compra] sin campus: se usan los valores de reserva y window.dispatchEvent');
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.addEventListener('click', (e) => this.#clic(e));
    }
    this.#quitar.forEach((q) => q());
    this.#quitar = [
      escuchar(EVT_ADD, this.#onAdd),
      escuchar(EVT_SES, this.#onSes),
      escuchar(EVT_CAMPANA, this.#onCampana),
      escuchar(EVT_MONEDA, this.#onMoneda),
      escuchar(EVT_PREF, this.#onPreferencias),
    ];
    this.#pintar();
  }

  disconnectedCallback() {
    this.#quitar.forEach((q) => q());
    this.#quitar = [];
  }

  // ---------- Cálculos ----------
  #totalCent(lineas = this.#lineas) {
    return lineas.reduce((s, l) => s + aCent(l.precio) * l.cantidad, 0);
  }

  #totalEnMoneda(moneda, lineas = this.#lineas) {
    return lineas.filter((l) => l.moneda === moneda).reduce((s, l) => s + enMoneda(l.precio, moneda) * l.cantidad, 0);
  }

  #monedasUsadas(lineas = this.#lineas) {
    return Object.keys(MONEDAS).filter((m) => lineas.some((l) => l.moneda === m));
  }

  #unidades() {
    return this.#lineas.reduce((s, l) => s + l.cantidad, 0);
  }

  #motivo() {
    if (!this.#lineas.length) return textos[this.#idioma].faltaProducto;
    if (!this.#usuarioId) return textos[this.#idioma].faltaSesion;
    return null;
  }

  // ---------- Confirmación del pedido ----------
  #confirmar() {
    if (this.#motivo()) return;
    const lineas = this.#lineas.map((l) => ({ ...l }));
    const creadoEn = new Date().toISOString();
    const pedidoBaseId = nuevoPedidoId();

    const detailV1 = {
      pedidoId: pedidoBaseId,
      usuarioId: this.#usuarioId,
      creadoEn,
      total: deCent(this.#totalCent(lineas)),
      lineas: lineas.map(({ productoId, nombre, precio, cantidad }) => ({ productoId, nombre, precio, cantidad })),
    };

    this.#lineas = [];
    this.#deshacer = null;
    this.#ultimoPedido = { ...detailV1, detalle: lineas };

    if (EMITIR_PEDIDO_V2) {
      const monedas = this.#monedasUsadas(lineas);
      monedas.forEach((m) => {
        const sublineas = lineas.filter((l) => l.moneda === m);
        const pedidoId = monedas.length === 1 ? pedidoBaseId : `${pedidoBaseId}-${m}`;
        emitir(EVT_PED_V2, this.#detalleV2({ pedidoId, usuarioId: this.#usuarioId, creadoEn }, sublineas, m));
      });
    } else {
      emitir(EVT_PED, detailV1);
    }

    this.#avisar(t => {
      const pagado = this.#monedasUsadas(lineas).map(m => this.#importe(this.#totalEnMoneda(m, lineas), m)).join(' · ');
      return t.avisoPedido(pedidoBaseId, pagado);
    });
  }

  #detalleV2(base, lineas, moneda) {
    const campanas = [...new Set(lineas.map((l) => l.campana).filter(Boolean))];
    const v2 = {
      pedidoId: base.pedidoId,
      usuarioId: base.usuarioId,
      creadoEn: base.creadoEn,
      moneda,
      total: moneda === 'EUR' ? deCent(this.#totalCent(lineas)) : deCent(this.#totalEnMoneda(moneda, lineas)),
      lineas: lineas.map(({ productoId, nombre, precio, cantidad }) => ({
        productoId,
        nombre,
        precio: moneda === 'EUR' ? precio : deCent(enMoneda(precio, moneda)),
        cantidad,
      })),
    };
    if (campanas.length === 1) v2['campaña'] = campanas[0];
    return v2;
  }

  #cambiar(clave, delta) {
    const l = this.#lineas.find((x) => claveLinea(x) === clave);
    if (!l) return;
    if (delta > 0 && l.cantidad >= MAX_POR_LINEA) {
      this.#avisar(t => t.maximo(MAX_POR_LINEA, l.nombre), 'aviso');
      return;
    }
    l.cantidad += delta;
    if (l.cantidad < 1) {
      this.#lineas = this.#lineas.filter((x) => x !== l);
      this.#avisar(t => t.quitado(l.nombre));
      return;
    }
    this.#avisar();
  }

  #vaciar() {
    if (!this.#lineas.length) return;
    this.#deshacer = this.#lineas.map((l) => ({ ...l }));
    this.#lineas = [];
    this.#avisar(t => t.vaciado);
  }

  #recuperar() {
    if (!this.#deshacer) return;
    this.#lineas = this.#deshacer;
    this.#deshacer = null;
    this.#avisar(t => t.recuperado);
  }

  #avisar(texto, tipo = 'ok') {
    this.#flash = texto ? { texto, tipo } : null;
    guardado.escribir(this.#lineas, this.#usuarioId);
    this.#pintar();
  }

  #clic(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.a === 'ok') this.#confirmar();
    else if (b.dataset.a === 'vaciar') this.#vaciar();
    else if (b.dataset.a === 'deshacer') this.#recuperar();
    else if (b.dataset.mas) this.#cambiar(b.dataset.mas, +1);
    else if (b.dataset.menos) this.#cambiar(b.dataset.menos, -1);
    else if (b.dataset.quitar) this.#cambiar(b.dataset.quitar, -Infinity);
  }

  // ---------- Pintar ----------
  #etiquetas(l) {
    const tags = [];
    if (l.campana) tags.push(`<span class="etiqueta bf" data-campana="${esc(l.campana)}">🏷️ ${esc(l.etiqueta || l.campana)}</span>`);
    if (l.moneda !== 'EUR') tags.push(`<span class="etiqueta" data-moneda-linea="${l.moneda}">${l.moneda}</span>`);
    return tags.length ? `<span class="etiquetas">${tags.join('')}</span>` : '';
  }

  #importe(cent, moneda = 'EUR') {
    return importe(cent, moneda, this.#idioma);
  }

  #pintar() {
    const r = this.shadowRoot;
    if (!r) return;

    this.lang = this.#idioma;
    this.dataset.densidad = this.#densidad;
    const t = textos[this.#idioma];
    const activo = r.activeElement;
    const claveFoco = activo?.dataset
      ? Object.entries(activo.dataset)
          .map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}="${String(v).replace(/["\\]/g, '\\$&')}"]`)
          .join('')
      : '';

    const motivo = this.#motivo();
    const hay = this.#lineas.length > 0;
    const unidades = this.#unidades();
    const u = this.#usuario;
    const c = this.#campana;

    const filas = hay
      ? this.#lineas
          .map((l) => {
            const n = esc(l.nombre);
            const k = esc(claveLinea(l));
            const unidad = enMoneda(l.precio, l.moneda);
            return `<tr data-linea="${k}">
              <td>${n}
                <span class="ud">${this.#importe(unidad, l.moneda)} / ${t.unidad}</span>
                ${this.#etiquetas(l)}
              </td>
              <td class="r"><span class="cant">
                <button type="button" data-menos="${k}" aria-label="${t.menos(n)}">−</button>
                <output aria-label="${t.cantidadDe(n)}">${l.cantidad}</output>
                <button type="button" data-mas="${k}" aria-label="${t.mas(n)}" ${l.cantidad >= MAX_POR_LINEA ? 'disabled' : ''}>+</button>
              </span></td>
              <td class="r subtotal">${this.#importe(unidad * l.cantidad, l.moneda)}</td>
              <td class="r acciones"><button type="button" class="quitar" data-quitar="${k}" aria-label="${t.quitarDelCarrito(n)}">${t.quitar}</button></td>
            </tr>`;
          })
          .join('')
      : `<tr><td colspan="4" class="vacio">${t.vacio}</td></tr>`;

    const monedas = this.#monedasUsadas();
    const totales = hay
      ? monedas
          .map((m) => {
            const n = this.#lineas.filter((l) => l.moneda === m).reduce((s, l) => s + l.cantidad, 0);
            return `<p class="total final" data-total-moneda="${m}"><small>${t.articulos(n)} ${t.en} ${t.monedas[m]}</small><b>${t.total} ${t.en} ${t.monedas[m]}: <span data-total>${this.#importe(this.#totalEnMoneda(m), m)}</span></b></p>`;
          })
          .join('') +
        (monedas.length > 1 ? `<p class="sub" data-separado>${t.separado}</p>` : '')
      : `<p class="total final"><small>${t.articulos(0)}</small><b>${t.total}: <span data-total>${this.#importe(0)}</span></b></p>`;
    const enCampana = this.#lineas.filter((l) => l.campana).reduce((s, l) => s + l.cantidad, 0);

    const p = this.#ultimoPedido;
    const resumen = p
      ? `<section class="resumen" aria-label="${t.ultimoPedido}">
          <h3>✅ ${t.confirmado}</h3>
          <p><b>${esc(p.pedidoId)}</b> · ${hora(p.creadoEn, this.#idioma)} · ${esc(u?.email || p.usuarioId)}</p>
          <ul>${p.detalle
            .map((l) => `<li>${l.cantidad} × ${esc(l.nombre)}${l.campana ? ` <b>(${esc(l.etiqueta || l.campana)})</b>` : ''} — ${this.#importe(enMoneda(l.precio, l.moneda) * l.cantidad, l.moneda)}</li>`)
            .join('')}</ul>
          ${this.#monedasUsadas(p.detalle)
            .map((m) => `<p class="total final" data-pagado="${m}"><span>${t.pagado} ${t.en} ${t.monedas[m]}</span><b>${this.#importe(this.#totalEnMoneda(m, p.detalle), m)}</b></p>`)
            .join('')}
        </section>`
      : '';

    r.innerHTML = `
      <style>${ESTILOS}</style>
      <header>
        <h1>${t.titulo}${unidades ? ` <span class="contador" aria-label="${t.articulos(unidades)} ${t.enCarrito}">${unidades}</span>` : ''}</h1>
        <span class="chip ${u ? '' : 'sin'}" title="${u ? esc(u.email) : ''}">${u ? `${t.sesion}: ${esc(u.nombre || u.email || u.id)}` : t.sinSesion}</span>
      </header>
      ${c ? `<div class="campana" role="status" data-campana-activa="${esc(c.codigo)}">🏷️ ${esc(c.etiqueta)} ${t.activo} <small>${t.descuento}</small></div>` : ''}
      <main><div class="contenido">
        <ol class="pasos" aria-label="${t.progreso}">
          <li class="${hay ? 'hecho' : ''}">1. ${t.carrito}</li>
          <li class="${u ? 'hecho' : ''}">2. ${t.sesion}</li>
          <li class="${motivo ? '' : 'hecho'}">3. ${t.confirmar}</li>
        </ol>
        <h2>${t.carrito}</h2>
        <p class="sub">${t.catalogo}</p>
        <div class="box">
          <div class="lista"><table>
            <tr class="cabecera"><th>${t.producto}</th><th class="r">${t.cantidad}</th><th class="r">${t.subtotal}</th><th><span hidden>${t.acciones}</span></th></tr>
            ${filas}
          </table></div>
          <div class="totales">
            ${enCampana ? `<p class="total" data-en-campana><small>${t.activos}</small><span>${enCampana}</span></p>` : ''}
            ${totales}
          </div>
          <div class="row">
            <button type="button" data-a="vaciar" ${hay ? '' : 'disabled'}>${t.vaciar}</button>
            <button type="button" data-a="ok" class="main" ${motivo ? 'disabled aria-describedby="motivo"' : ''}>${t.confirmarPedido}</button>
          </div>
          ${motivo ? `<p id="motivo" class="motivo">${motivo}</p>` : ''}
          <p class="ok ${this.#flash?.tipo === 'aviso' ? 'aviso' : ''}" role="status">${esc(this.#flash?.texto(t) ?? '')}${
            this.#deshacer ? ` <button type="button" class="enlace" data-a="deshacer">${t.deshacer}</button>` : ''
          }</p>
        </div>
        ${resumen}
      </div></main>`;

    if (claveFoco) r.querySelector(claveFoco)?.focus();
  }
}

if (!customElements.get('ucjc-compra')) {
  customElements.define('ucjc-compra', UcjcCompra);
}

export default { nombre: 'compra', version: '0.5.0' };
