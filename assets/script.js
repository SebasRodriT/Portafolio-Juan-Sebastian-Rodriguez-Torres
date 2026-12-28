"use strict";

const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Menú en celular */
const menu = document.querySelector(".menu");
const botonMenu = document.querySelector(".abrir-menu");

function cambiarMenu(abierto) {
  menu.classList.toggle("abierto", abierto);
  botonMenu.setAttribute("aria-expanded", String(abierto));
  botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
}

botonMenu.addEventListener("click", () => cambiarMenu(!menu.classList.contains("abierto")));
menu.addEventListener("click", (e) => e.target.closest("a") && cambiarMenu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("abierto")) {
    cambiarMenu(false);
    botonMenu.focus();
  }
});

/* Sección actual en la barra */
const enlaces = [...menu.querySelectorAll('a[href^="#"]:not(.boton)')];
const secciones = enlaces.map((a) => document.querySelector(a.getAttribute("href")));

function marcarSeccion() {
  const linea = window.innerHeight * 0.35;
  let actual = 0;
  secciones.forEach((s, i) => {
    if (s.getBoundingClientRect().top <= linea) actual = i;
  });
  enlaces.forEach((a, i) => {
    if (i === actual) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}

let pendiente = false;
window.addEventListener("scroll", () => {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    marcarSeccion();
    pendiente = false;
  });
}, { passive: true });
marcarSeccion();

/* Aparición suave */
const porRevelar = document.querySelectorAll(".revelar");
if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      observador.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  porRevelar.forEach((el) => observador.observe(el));
} else {
  porRevelar.forEach((el) => el.classList.add("visible"));
}

/* Filtro de skills */
const filtros = document.querySelectorAll(".filtros button");
const tarjetas = document.querySelectorAll(".skill");
filtros.forEach((boton) => {
  boton.addEventListener("click", () => {
    const grupo = boton.dataset.filtro;
    filtros.forEach((b) => b.setAttribute("aria-pressed", String(b === boton)));
    tarjetas.forEach((t) => {
      t.hidden = grupo !== "todos" && !t.dataset.grupo.split(" ").includes(grupo);
    });
  });
});

/* Fichas de proyecto */
document.querySelectorAll("[data-ficha]").forEach((boton) => {
  const ficha = document.getElementById(boton.dataset.ficha);
  boton.addEventListener("click", () => {
    ficha.showModal();
    ficha.scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
  });
  ficha.addEventListener("close", () => {
    document.documentElement.style.overflow = "";
  });
  ficha.addEventListener("click", (e) => {
    if (e.target === ficha || e.target.closest(".cerrar")) ficha.close();
  });
});

/* Órbitas de Migrato */
const lienzo = document.querySelector(".orbita canvas");
const ctx = lienzo.getContext("2d");
const anillos = Array.from({ length: 9 }, (_, i) => ({
  inclinacion: 0.25 + (i % 3) * 0.42,
  giro: (i * Math.PI) / 9,
  radio: 0.62 + (i % 4) * 0.11,
  velocidad: (i % 2 ? -1 : 1) * (0.05 + (i % 3) * 0.02),
}));
let ancho = 0;
let alto = 0;
let visible = false;
let cuadro = 0;

function medir() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  ancho = lienzo.clientWidth;
  alto = lienzo.clientHeight;
  lienzo.width = ancho * escala;
  lienzo.height = alto * escala;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
}

function dibujar(ms) {
  const t = ms / 1000;
  const base = Math.min(ancho, alto) * 0.44;
  ctx.clearRect(0, 0, ancho, alto);
  anillos.forEach((a, n) => {
    const giro = a.giro + t * a.velocidad;
    for (let i = 0; i < 180; i += 1) {
      const angulo = (i / 180) * Math.PI * 2 + t * 0.06;
      const x0 = Math.cos(angulo) * a.radio;
      const y0 = Math.sin(angulo) * a.radio * Math.cos(a.inclinacion * 1.4);
      const z = Math.sin(angulo) * Math.sin(a.inclinacion * 1.4);
      const x = ancho / 2 + (x0 * Math.cos(giro) - y0 * Math.sin(giro)) * base * 1.1;
      const y = alto / 2 + (x0 * Math.sin(giro) + y0 * Math.cos(giro)) * base * 1.1;
      const luz = 0.25 + (z + 1) * 0.34;
      const nodo = i % 45 === (n * 7) % 45;
      ctx.fillStyle = `rgba(156, 202, 255, ${nodo ? 1 : luz})`;
      const lado = nodo ? 3.6 : 1.3;
      ctx.fillRect(x - lado / 2, y - lado / 2, lado, lado);
    }
  });
}

function animar(ms) {
  dibujar(ms);
  if (visible && !sinMovimiento.matches) cuadro = requestAnimationFrame(animar);
}

function reanudar() {
  cancelAnimationFrame(cuadro);
  if (visible && !sinMovimiento.matches) cuadro = requestAnimationFrame(animar);
  else dibujar(4000);
}

new ResizeObserver(() => { medir(); dibujar(performance.now()); }).observe(lienzo);
new IntersectionObserver((e) => { visible = e[0].isIntersecting; reanudar(); }).observe(lienzo);
sinMovimiento.addEventListener("change", reanudar);
