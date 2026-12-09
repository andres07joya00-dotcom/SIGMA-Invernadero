// Timelapse
let frames        = [];   // HTMLImageElement[]
let frameActual   = 0;
let reproduciendo = false;
let pausado       = false;
let animationId   = null;
let ultimoTiempo  = 0;

const FPS         = 10;           // frames por segundo (ajustable)
const FRAME_DELAY = 1000 / FPS;

// 1. Abrir modal y empezar carga
async function abrirTimelapse() {

  if (imagenesActuales.length === 0) {
    alert("No hay imágenes para el timelapse");
    return;
  }

  // Mostrar modal con pantalla de carga
  document.getElementById("modalTimelapse").classList.add("mostrar");
  document.getElementById("cargandoOverlay").classList.add("visible");
  document.getElementById("cargandoProgreso").textContent = "0 / 0";
  document.getElementById("btnPausaPlay").textContent = "⏸ Pausar";

  // Preparar canvas
  const canvas = document.getElementById("timelapseCanvas");
  const ctx    = canvas.getContext("2d");

  // Reducir frames si hay muchos (máx 400)
  let lista = imagenesActuales;
  if (lista.length > 400) {
    const salto = Math.ceil(lista.length / 400);
    lista = lista.filter((_, i) => i % salto === 0);
  }

  // Precargar imágenes con progreso
  frames = await precargarConProgreso(lista);

  if (frames.length === 0) {
    alert("No se pudieron cargar las imágenes");
    cerrarTimelapse();
    return;
  }

  // Ajustar tamaño del canvas a la primera imagen
  canvas.width  = frames[0].naturalWidth  || 960;
  canvas.height = frames[0].naturalHeight || 540;

  // Ocultar overlay de carga y arrancar
  document.getElementById("cargandoOverlay").classList.remove("visible");

  frameActual   = 0;
  reproduciendo = true;
  pausado       = false;
  ultimoTiempo  = performance.now();

  // Dibujar primer frame inmediatamente
  dibujarFrame(ctx, canvas, 0);
  actualizarUI();

  // Arrancar el loop
  animationId = requestAnimationFrame(
    (t) => loopTimelapse(t, ctx, canvas)
  );
}

// 2. Precarga con progreso visual
function precargarConProgreso(lista) {
  return new Promise(resolve => {
    const total    = lista.length;
    let cargadas   = 0;
    const imagenes = [];

    function actualizar() {
      cargadas++;
      document.getElementById("cargandoProgreso")
        .textContent = `${cargadas} / ${total}`;
      if (cargadas === total) {
        resolve(imagenes.filter(Boolean));
      }
    }

    lista.forEach((imgData, i) => {
      const img    = new Image();
      img.crossOrigin = "anonymous";   // evita errores CORS en canvas
      img.onload  = () => { imagenes[i] = img; actualizar(); };
      img.onerror = () => { imagenes[i] = null; actualizar(); };
      img.src     = imgData.url;
    });
  });
}

// 3. Loop de animación con requestAnimationFrame
function loopTimelapse(tiempo, ctx, canvas) {

  if (!reproduciendo) return;   // parado → no continuar

  if (!pausado) {
    const delta = tiempo - ultimoTiempo;

    if (delta >= FRAME_DELAY) {
      dibujarFrame(ctx, canvas, frameActual);
      actualizarUI();
      frameActual++;
      ultimoTiempo = tiempo;

      // ¿Terminó?
      if (frameActual >= frames.length) {
        reproduciendo = false;
        document.getElementById("btnPausaPlay").textContent = "✅ Terminado";
        return;  // salir del loop → se muestra el último frame
      }
    }
  }

  // Seguir el loop
  animationId = requestAnimationFrame(
    (t) => loopTimelapse(t, ctx, canvas)
  );
}

// 4. Dibujar un frame en el canvas
function dibujarFrame(ctx, canvas, indice) {
  const img = frames[indice];
  if (!img) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

// 5. Actualizar barra de progreso y contador
function actualizarUI() {
  const total    = frames.length;
  const actual   = frameActual + 1;
  const pct      = total > 0 ? (actual / total) * 100 : 0;

  document.getElementById("progresoFill").style.width  = pct + "%";
  document.getElementById("contadorFrames").textContent = `${actual} / ${total}`;
}

// 6. Pausar / Reanudar
function togglePausa() {
  if (!reproduciendo && !pausado) return; // ya terminó

  pausado = !pausado;
  document.getElementById("btnPausaPlay").textContent =
    pausado ? "▶️ Reanudar" : "⏸ Pausar";

  // Si reanudamos, relanzar el loop
  if (!pausado) {
    reproduciendo = true;
    ultimoTiempo  = performance.now();
    const canvas  = document.getElementById("timelapseCanvas");
    const ctx     = canvas.getContext("2d");
    animationId   = requestAnimationFrame(
      (t) => loopTimelapse(t, ctx, canvas)
    );
  }
}

// 7. Reiniciar desde el frame 0
function reiniciarTimelapse() {
  cancelAnimationFrame(animationId);

  frameActual   = 0;
  reproduciendo = true;
  pausado       = false;
  ultimoTiempo  = performance.now();

  document.getElementById("btnPausaPlay").textContent = "⏸ Pausar";

  const canvas = document.getElementById("timelapseCanvas");
  const ctx    = canvas.getContext("2d");

  dibujarFrame(ctx, canvas, 0);
  actualizarUI();

  animationId = requestAnimationFrame(
    (t) => loopTimelapse(t, ctx, canvas)
  );
}

// 8. Cerrar modal y limpiar todo
function cerrarTimelapse() {
  reproduciendo = false;
  pausado       = false;
  cancelAnimationFrame(animationId);

  document.getElementById("modalTimelapse").classList.remove("mostrar");
  document.getElementById("cargandoOverlay").classList.remove("visible");

  // Limpiar canvas
  const canvas = document.getElementById("timelapseCanvas");
  const ctx    = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Liberar memoria
  frames      = [];
  frameActual = 0;

  document.getElementById("progresoFill").style.width     = "0%";
  document.getElementById("contadorFrames").textContent   = "0 / 0";
  document.getElementById("btnPausaPlay").textContent     = "⏸ Pausar";
}
