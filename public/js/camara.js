let modoFiltro    = false;
let intervalo     = null;
let imagenesActuales = [];


function volver() {
  window.location.href = "/dashboard.html";
}

async function cargarImagenes() {
  try {
    const res = await fetch("/imagenes");
    if (!res.ok) throw new Error();
    const data = await res.json();
    imagenesActuales = data;
    renderizar(data);
    return data;
  } catch {
    mostrarMensaje("🔌 Conectando con cámara...");
    return [];
  }
}

function mostrarMensaje(msg) {
  document.getElementById("galeria").innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:60px;color:#666;font-size:18px;">
      ${msg}
    </div>`;
}

async function verTodas() {
  modoFiltro = false;
  document.getElementById("fechaInput").value = "";
  mostrarMensaje("📱 Cargando imágenes...");
  const data = await cargarImagenes();
  if (data.length === 0) mostrarMensaje("📷 No hay imágenes");
  iniciarAutoRefresh();
}

async function filtrar() {
  const fecha = document.getElementById("fechaInput").value;
  if (!fecha) { verTodas(); return; }
  modoFiltro = true;
  clearInterval(intervalo);
  mostrarMensaje("🔍 Filtrando...");
  try {
    const res = await fetch(`/imagenes/${fecha}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    imagenesActuales = data;
    renderizar(data);
  } catch {
    mostrarMensaje("❌ No hay imágenes para esa fecha");
  }
}

function renderizar(lista) {
  const galeria = document.getElementById("galeria");
  if (lista.length === 0) {
    galeria.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:80px;color:#666;">
        📷 No hay imágenes
      </div>`;
    return;
  }
  galeria.innerHTML = "";
  lista.slice().reverse().forEach(img => {
    const div  = document.createElement("div");
    div.className = "img-card";
    const fecha = new Date(img.created_at);
    div.innerHTML = `
      <img src="${img.url}" loading="lazy">
      <div class="overlay"><div class="icono-camara">📷</div></div>
      <div class="info">
        <div class="fecha">${fecha.toLocaleDateString('es-ES')}</div>
        <div class="hora">${fecha.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</div>
      </div>`;
    div.onclick = () => window.open(img.url, "_blank");
    galeria.appendChild(div);
  });
}

function iniciarAutoRefresh() {
  clearInterval(intervalo);
  intervalo = setInterval(() => {
    if (!modoFiltro) cargarImagenes();
  }, 60000);
}

document.addEventListener("DOMContentLoaded", () => {
  const hoy = new Date().toISOString().split("T")[0];
  document.getElementById("fechaInput").value = hoy;
  verTodas();
});
