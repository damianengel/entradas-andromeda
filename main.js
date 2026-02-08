import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";



// ---- Cargar entradas (solo para debug) ----
async function cargarEntradas() {
  const querySnapshot = await getDocs(collection(db, "entradas"));
  querySnapshot.forEach((doc) => {
    console.log(doc.id, doc.data());
  });
}

cargarEntradas();

// ---- Modal ----
function abrirModal() {
  document.getElementById("modal-mail").classList.remove("hidden");
}

function cerrarModal() {
  document.getElementById("modal-mail").classList.add("hidden");
}

document.querySelector(".boton-comprar").addEventListener("click", abrirModal);
document.querySelector(".btn-cancelar").addEventListener("click", cerrarModal);

// ---- Validación de mail ----
document.getElementById("btn-ir-pagar").addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const confirm = document.getElementById("emailConfirm").value.trim();
  const error = document.getElementById("mail-error");

  if (!email || !confirm) {
    error.textContent = "Completá ambos campos";
    return;
  }

  if (email !== confirm) {
    error.textContent = "Los mails no coinciden";
    return;
  }

  error.textContent = "";

  const totalTexto = document.querySelector(".resumen-total .precio").textContent;
  const total = parseInt(totalTexto.replace(/\D/g, ""));

  if (total === 0) {
    alert("Seleccioná al menos una entrada");
    return;
  }

  const entradasSeleccionadas = obtenerEntradasSeleccionadas();

  try {
    await addDoc(collection(db, "compras"), {
      email: email,
      total: total,
      entradas: entradasSeleccionadas,
      fecha: serverTimestamp()
    });

    alert("Compra registrada correctamente 🚀");

  } catch (e) {
    console.error("Error guardando compra", e);
    alert("Error al guardar la compra");
  }
});

// ---- Contadores ----
const stocks = {};

async function cargarStock() {
  const querySnapshot = await getDocs(collection(db, "entradas"));

  querySnapshot.forEach((doc) => {
    stocks[doc.id] = doc.data().Stock;
  });

  inicializarContadores();
}

cargarStock();

function inicializarContadores() {
  document.querySelectorAll(".entrada-item").forEach(item => {
    const id = item.dataset.id;
    const stock = stocks[id] ?? 0;

    const btnMenos = item.querySelector(".entrada-contador button:first-child");
    const btnMas = item.querySelector(".entrada-contador button:last-child");
    const numero = item.querySelector(".entrada-contador span");

    let cantidad = 0;

    if (stock === 0) {
      btnMas.disabled = true;
      item.classList.add("sin-stock");
    }

    btnMas.addEventListener("click", () => {
      if (cantidad < stock) {
        cantidad++;
        numero.textContent = cantidad;
        actualizarTotal();
      }

      if (cantidad >= stock) {
        btnMas.disabled = true;
      }
    });

    btnMenos.addEventListener("click", () => {
      if (cantidad > 0) {
        cantidad--;
        numero.textContent = cantidad;
        btnMas.disabled = false;
        actualizarTotal();
      }
    });
  });
}

// ---- Total ----
const totalSpan = document.querySelector(".resumen-total .precio");

function actualizarTotal() {
  let total = 0;

  document.querySelectorAll(".entrada-item").forEach(item => {
    const precioText = item.querySelector(".entrada-precio").textContent;
    const precio = parseInt(precioText.replace(/\D/g, ""));
    const cantidad = parseInt(item.querySelector(".entrada-contador span").textContent);

    total += precio * cantidad;
  });

  totalSpan.textContent = "$ " + total.toLocaleString("es-AR");

  // 🔒 Bloquear / habilitar comprar
  botonComprar.disabled = total === 0;
}

function obtenerEntradasSeleccionadas() {
  const entradas = {};

  document.querySelectorAll(".entrada-item").forEach(item => {
    const id = item.dataset.id;
    const cantidad = parseInt(
      item.querySelector(".entrada-contador span").textContent
    );

    if (cantidad > 0) {
      entradas[id] = cantidad;
    }
  });

  return entradas;
}

const botonComprar = document.querySelector(".boton-comprar");
botonComprar.disabled = true;