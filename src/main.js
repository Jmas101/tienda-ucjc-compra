// Compra C · <ucjc-compra>
// Cumple presentacion-campus@1: colores, tipografía, radios y espacios salen de --ucjc-* (con valor
// de reserva), sin la marca «important», y todo listener puesto en window se quita en disconnectedCallback.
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
const EVT_PED = 'ucjc:compra:pedido-confirmado@1';
const EVT_PED_V2 = 'ucjc:compra:pedido-confirmado@2';

// pedido-confirmado@2 sigue PROPUESTO: «Mientras esté propuesto, Compra sigue emitiendo el @1».
export const EMITIR_PEDIDO_V2 = false;

const esc = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const hora = (iso) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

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
  #flash = { texto: '', tipo: 'ok' };
  #deshacer = null;
  #ultimoPedido = null;
  #quitar = [];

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
      tope ? `Máximo ${MAX_POR_LINEA} unidades de «${nueva.nombre}»` : `Añadido: ${nueva.nombre}${nueva.etiqueta ? ` (${nueva.etiqueta})` : ''}`,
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
      this.#flash = { texto: '', tipo: 'ok' };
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
    this.#avisar(d.activa ? `${etiqueta} activado: lo que añadas ahora lleva su descuento.` : `${etiqueta} ha terminado.`);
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
    if (!this.#lineas.length) return 'El carrito está vacío: añade un producto del catálogo para poder confirmar.';
    if (!this.#usuarioId) return 'Inicia sesión en Identidad para confirmar el pedido.';
    return null;
  }

  // ---------- Emite: pedido-confirmado@1 (o @2 si pasa a firmado, sustituyendo al @1) ----------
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

    const pagado = this.#monedasUsadas(lineas).map((m) => importe(this.#totalEnMoneda(m, lineas), m)).join(' · ');
    this.#avisar(`Pedido ${pedidoBaseId} confirmado (${pagado})`);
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
      this.#avisar(`Máximo ${MAX_POR_LINEA} unidades de «${l.nombre}»`, 'aviso');
      return;
    }
    l.cantidad += delta;
    if (l.cantidad < 1) {
      this.#lineas = this.#lineas.filter((x) => x !== l);
      this.#avisar(`Quitado: ${l.nombre}`);
      return;
    }
    this.#avisar('');
  }

  #vaciar() {
    if (!this.#lineas.length) return;
    this.#deshacer = this.#lineas.map((l) => ({ ...l }));
    this.#lineas = [];
    this.#avisar('Carrito vaciado.');
  }

  #recuperar() {
    if (!this.#deshacer) return;
    this.#lineas = this.#deshacer;
    this.#deshacer = null;
    this.#avisar('Carrito recuperado.');
  }

  #avisar(texto, tipo = 'ok') {
    this.#flash = { texto, tipo };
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

  #pintar() {
    const r = this.shadowRoot;
    if (!r) return;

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
                <span class="ud">${importe(unidad, l.moneda)} / ud.</span>
                ${this.#etiquetas(l)}
              </td>
              <td class="r"><span class="cant">
                <button type="button" data-menos="${k}" aria-label="Quitar una unidad de ${n}">−</button>
                <output aria-label="Cantidad de ${n}">${l.cantidad}</output>
                <button type="button" data-mas="${k}" aria-label="Añadir una unidad de ${n}" ${l.cantidad >= MAX_POR_LINEA ? 'disabled' : ''}>+</button>
              </span></td>
              <td class="r subtotal">${importe(unidad * l.cantidad, l.moneda)}</td>
              <td class="r acciones"><button type="button" class="quitar" data-quitar="${k}" aria-label="Quitar ${n} del carrito">Quitar</button></td>
            </tr>`;
          })
          .join('')
      : '<tr><td colspan="4" class="vacio">Tu carrito está vacío. Añade productos desde el catálogo.</td></tr>';

    const monedas = this.#monedasUsadas();
    const totales = hay
      ? monedas
          .map((m) => {
            const n = this.#lineas.filter((l) => l.moneda === m).reduce((s, l) => s + l.cantidad, 0);
            return `<p class="total final" data-total-moneda="${m}"><small>${n} artículo${n === 1 ? '' : 's'} en ${MONEDAS[m].nombre}</small><b>Total a pagar en ${MONEDAS[m].nombre}: <span data-total>${importe(this.#totalEnMoneda(m), m)}</span></b></p>`;
          })
          .join('') +
        (monedas.length > 1 ? '<p class="sub" data-separado>Cada moneda se paga por separado: sus importes no se suman entre sí.</p>' : '')
      : `<p class="total final"><small>0 artículos</small><b>Total a pagar: <span data-total>${importe(0)}</span></b></p>`;
    const enCampana = this.#lineas.filter((l) => l.campana).reduce((s, l) => s + l.cantidad, 0);

    const p = this.#ultimoPedido;
    const resumen = p
      ? `<section class="resumen" aria-label="Último pedido confirmado">
          <h3>✅ Pedido confirmado</h3>
          <p><b>${esc(p.pedidoId)}</b> · ${hora(p.creadoEn)} · ${esc(u?.email || p.usuarioId)}</p>
          <ul>${p.detalle
            .map((l) => `<li>${l.cantidad} × ${esc(l.nombre)}${l.campana ? ` <b>(${esc(l.etiqueta || l.campana)})</b>` : ''} — ${importe(enMoneda(l.precio, l.moneda) * l.cantidad, l.moneda)}</li>`)
            .join('')}</ul>
          ${this.#monedasUsadas(p.detalle)
            .map((m) => `<p class="total final" data-pagado="${m}"><span>Total pagado en ${MONEDAS[m].nombre}</span><b>${importe(this.#totalEnMoneda(m, p.detalle), m)}</b></p>`)
            .join('')}
        </section>`
      : '';

    r.innerHTML = `
      <style>${ESTILOS}</style>
      <header>
        <h1>UCJC Compra${unidades ? ` <span class="contador" aria-label="${unidades} artículos en el carrito">${unidades}</span>` : ''}</h1>
        <span class="chip ${u ? '' : 'sin'}" title="${u ? esc(u.email) : ''}">${u ? `Sesión: ${esc(u.nombre || u.email || u.id)}` : 'Sin sesión'}</span>
      </header>
      ${c ? `<div class="campana" role="status" data-campana-activa="${esc(c.codigo)}">🏷️ ${esc(c.etiqueta)} activo <small>Los productos que añadas ahora llevan el descuento de la campaña.</small></div>` : ''}
      <main><div class="contenido">
        <ol class="pasos" aria-label="Progreso de la compra">
          <li class="${hay ? 'hecho' : ''}">1. Carrito</li>
          <li class="${u ? 'hecho' : ''}">2. Sesión</li>
          <li class="${motivo ? '' : 'hecho'}">3. Confirmar</li>
        </ol>
        <h2>Carrito</h2>
        <p class="sub">Precios y moneda según el catálogo. Un mismo producto en otra moneda o en campaña aparece en una línea aparte.</p>
        <div class="box">
          <div class="lista"><table>
            <tr class="cabecera"><th>Producto</th><th class="r">Cantidad</th><th class="r">Precio</th><th><span hidden>Acciones</span></th></tr>
            ${filas}
          </table></div>
          <div class="totales">
            ${enCampana ? `<p class="total" data-en-campana><small>Artículos con descuento de campaña</small><span>${enCampana}</span></p>` : ''}
            ${totales}
          </div>
          <div class="row">
            <button type="button" data-a="vaciar" ${hay ? '' : 'disabled'}>Vaciar</button>
            <button type="button" data-a="ok" class="main" ${motivo ? 'disabled aria-describedby="motivo"' : ''}>Confirmar pedido</button>
          </div>
          ${motivo ? `<p id="motivo" class="motivo">${motivo}</p>` : ''}
          <p class="ok ${this.#flash.tipo === 'aviso' ? 'aviso' : ''}" role="status">${esc(this.#flash.texto)}${
            this.#deshacer ? ` <button type="button" class="enlace" data-a="deshacer">Deshacer</button>` : ''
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

export default { nombre: 'compra', version: '0.4.7' };