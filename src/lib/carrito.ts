"use client";

import { useSyncExternalStore } from "react";

// El carrito vive en el navegador del cliente (localStorage), así se conserva al cerrar la página.
// Los precios guardados aquí son SOLO para mostrar: el servidor recalcula todo al hacer el pedido.

export type ItemCarrito = {
  varianteId: string;
  slug: string;
  nombre: string;
  talla: string;
  precio: number;
  foto: string;
  cantidad: number;
  maximo: number; // stock conocido al agregar (máx. 10)
};

type Estado = { items: ItemCarrito[]; abierto: boolean };

const CLAVE = "volta-carrito-v1";
const VACIO: Estado = { items: [], abierto: false };
let estado: Estado = VACIO;
let cargado = false;
const oyentes = new Set<() => void>();

function leer(): ItemCarrito[] {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    if (!Array.isArray(datos)) return [];
    return datos
      .filter((x) => x && typeof x.varianteId === "string" && Number.isInteger(x.cantidad) && x.cantidad > 0)
      .slice(0, 20);
  } catch {
    return [];
  }
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado.items));
  } catch {}
}

function emitir(nuevo: Estado, persistir = true) {
  estado = nuevo;
  if (persistir) guardar();
  oyentes.forEach((o) => o());
}

function suscribir(o: () => void) {
  if (!cargado) {
    cargado = true;
    estado = { ...estado, items: leer() };
    // Sincroniza si el cliente tiene la tienda abierta en otra pestaña
    window.addEventListener("storage", (e) => {
      if (e.key === CLAVE) emitir({ ...estado, items: leer() }, false);
    });
  }
  oyentes.add(o);
  return () => oyentes.delete(o);
}

export function useCarrito() {
  const e = useSyncExternalStore(suscribir, () => estado, () => VACIO);
  const unidades = e.items.reduce((s, i) => s + i.cantidad, 0);
  const subtotal = e.items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  return { ...e, unidades, subtotal, listo: cargado };
}

const limitar = (n: number, max: number) => Math.max(1, Math.min(n, max, 10));

export const carrito = {
  agregar(item: Omit<ItemCarrito, "cantidad">, cantidad = 1) {
    const existe = estado.items.find((i) => i.varianteId === item.varianteId);
    const items = existe
      ? estado.items.map((i) => (i === existe ? { ...i, ...item, cantidad: limitar(i.cantidad + cantidad, item.maximo) } : i))
      : [...estado.items, { ...item, cantidad: limitar(cantidad, item.maximo) }].slice(-20);
    emitir({ items, abierto: true });
  },
  cambiarCantidad(varianteId: string, cantidad: number) {
    emitir({ ...estado, items: estado.items.map((i) => (i.varianteId === varianteId ? { ...i, cantidad: limitar(cantidad, i.maximo) } : i)) });
  },
  quitar(varianteId: string) {
    emitir({ ...estado, items: estado.items.filter((i) => i.varianteId !== varianteId) });
  },
  /** Reemplaza los datos con los que confirmó el servidor (precio y stock actuales). */
  actualizar(items: ItemCarrito[]) {
    emitir({ ...estado, items });
  },
  vaciar() {
    emitir({ items: [], abierto: false });
  },
  abrir() {
    emitir({ ...estado, abierto: true }, false);
  },
  cerrar() {
    emitir({ ...estado, abierto: false }, false);
  },
};
