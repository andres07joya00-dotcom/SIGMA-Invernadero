let frames        = [];
let frameActual   = 0;
let reproduciendo = false;
let pausado       = false;
let animationId   = null;
let ultimoTiempo  = 0;

const FPS         = 10;
const FRAME_DELAY = 1000 / FPS;

async function abrirTimelapse() {

  if (imagenesActuales.length === 0) {
    alert("No hay imágenes para el timelapse");
    return;
  }

  document.getElementById("modalTimelapse").classList.add("mostrar");
  document.getElementById("cargandoOverlay").classList.add("visible");
  document.getElementById("cargandoProgreso").textContent = "0 / 0";
  document.getElementById("btnPausaPlay").textContent = "Pausar";

  const canvas = document.getElementById("timelapseCanvas");
  const ctx    = canvas.getContext("2d");

  // Limitamos la precarga a 400 imágenes por secuencia.
  let lista = imagenesActuales;
  if (lista.length > 400) {
    const salto = Math.ceil(lista.length / 400);
    lista = lista.filter((_, i) => i % salto === 0);
  }

  frames = await precargarConProgreso(lista);

  if (frames.length === 0) {
    alert("No se pudieron cargar las imágenes");
    cerrarTimelapse();
    return;
  }

  canvas.width  = frames[0].naturalWidth  || 960;
  canvas.height = frames[0].naturalHeight || 540;

  document.getElementById("cargandoOverlay").classList.remove("visible");

  frameActual   = 0;
  reproduciendo = true;
  pausado       = false;
  ultimoTiempo  = performance.now();

  dibujarFrame(ctx, canvas, 0);
  actualizarUI();

  animationId = requestAnimationFrame(
    (t) => loopTimelapse(t, ctx, canvas)
  );
}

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
      img.crossOrigin = "anonymous";
      img.onload  = () => { imagenes[i] = img; actualizar(); };
      img.onerror = () => { imagenes[i] = null; actualizar(); };
      img.src     = imgData.url;
    });
  });
}

function loopTimelapse(tiempo, ctx, canvas) {

  if (!reproduciendo) return;

  if (!pausado) {
    const delta = tiempo - ultimoTiempo;

    if (delta >= FRAME_DELAY) {
      dibujarFrame(ctx, canvas, frameActual);
      actualizarUI();
      frameActual++;
      ultimoTiempo = tiempo;

      if (frameActual >= frames.length) {
        reproduciendo = false;
        document.getElementById("btnPausaPlay").textContent = "Terminado";
        return;
      }
    }
  }

  animationId = requestAnimationFrame(
    (t) => loopTimelapse(t, ctx, canvas)
  );
}

function dibujarFrame(ctx, canvas, indice) {
  const img = frames[indice];
  if (!img) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

function actualizarUI() {
  const total    = frames.length;
  const actual   = frameActual + 1;
  const pct      = total > 0 ? (actual / total) * 100 : 0;

  document.getElementById("progresoFill").style.width  = pct + "%";
  document.getElementById("contadorFrames").textContent = `${actual} / ${total}`;
}

function togglePausa() {
  if (!reproduciendo && !pausado) return;

  pausado = !pausado;
  document.getElementById("btnPausaPlay").textContent =
    pausado ? "Reanudar" : "Pausar";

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

function reiniciarTimelapse() {
  cancelAnimationFrame(animationId);

  frameActual   = 0;
  reproduciendo = true;
  pausado       = false;
  ultimoTiempo  = performance.now();

  document.getElementById("btnPausaPlay").textContent = "Pausar";

  const canvas = document.getElementById("timelapseCanvas");
  const ctx    = canvas.getContext("2d");

  dibujarFrame(ctx, canvas, 0);
  actualizarUI();

  animationId = requestAnimationFrame(
    (t) => loopTimelapse(t, ctx, canvas)
  );
}

function cerrarTimelapse() {
  reproduciendo = false;
  pausado       = false;
  cancelAnimationFrame(animationId);

  document.getElementById("modalTimelapse").classList.remove("mostrar");
  document.getElementById("cargandoOverlay").classList.remove("visible");

  const canvas = document.getElementById("timelapseCanvas");
  const ctx    = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  frames      = [];
  frameActual = 0;

  document.getElementById("progresoFill").style.width     = "0%";
  document.getElementById("contadorFrames").textContent   = "0 / 0";
  document.getElementById("btnPausaPlay").textContent     = "Pausar";
}
