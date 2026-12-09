// ← VOLVER
function volver() {
  window.location.href = "/dashboard.html";
}

// Objetos Chart
let charts = {};

// Configuración común
const configBase = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        font: { size: 14, family: 'Arial' },
        color: '#2c5530',
        padding: 20
      }
    }
  },
  scales: {
    y: {
      grid: { color: 'rgba(44, 85, 48, 0.1)' },
      ticks: { color: '#555', font: { size: 12 } },
      beginAtZero: true
    },
    x: {
      grid: { color: 'rgba(44, 85, 48, 0.1)' },
      ticks: { color: '#555', font: { size: 11 }, maxTicksLimit: 12 }
    }
  },
  animation: {
    duration: 800,
    easing: 'easeOutQuart'
  }
};

const colores = {
  suelo: '#4CAF50',
  temp: '#FF9800',
  aire: '#2196F3',
  luz: '#FFEB3B'
};

//LIMPIAR ERRORES
function limpiarErrores() {
  document.querySelectorAll('.overlay-error').forEach(el => el.remove());
}

//LOADING SUAVE
function mostrarLoading() {
  document.querySelectorAll('canvas').forEach(canvas => {
    canvas.style.opacity = 0.3;
  });
}

//ERROR SIN ROMPER DOM
function mostrarError(mensaje) {
  document.querySelectorAll('.grafica-item').forEach(item => {

    let overlay = item.querySelector('.overlay-error');

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'overlay-error';
      item.style.position = "relative";
      item.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div style="
        position:absolute;
        top:0; left:0;
        width:100%; height:100%;
        background:rgba(255,255,255,0.85);
        display:flex;
        align-items:center;
        justify-content:center;
        flex-direction:column;
        font-weight:bold;
        color:#555;
      ">
        😔 No hay datos<br>
        <small>${mensaje}</small>
      </div>
    `;
  });
}

//DESTRUIR CHARTS
function destruirCharts() {
  Object.values(charts).forEach(chart => {
    if (chart && typeof chart.destroy === 'function') {
      chart.destroy();
    }
  });
  charts = {};
}

//CREAR GRÁFICA SEGURA
function actualizarGrafica(idCanvas, labels, data, titulo, color) {
  const canvas = document.getElementById(idCanvas);
  if (!canvas) return;

  if (charts[idCanvas]) {
    charts[idCanvas].destroy();
  }

  charts[idCanvas] = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: titulo,
        data,
        borderColor: color,
        backgroundColor: color + '20',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 4
      }]
    },
    options: {
      ...configBase,
      plugins: {
        ...configBase.plugins,
        title: {
          display: true,
          text: titulo
        }
      }
    }
  });
}

//CARGAR DATOS
async function cargarDatos(fecha) {
  try {
    limpiarErrores();

    const res = await fetch(`/historial/${fecha}`);
    const data = await res.json();

    if (!data || data.length === 0) {
      destruirCharts();
      mostrarError("No hay datos para esta fecha");
      return;
    }

    const horas = data.map(d =>
      new Date(d.created_at).toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Bogota'
      })
    );

    // Restaurar opacidad
    document.querySelectorAll('canvas').forEach(c => c.style.opacity = 1);

    destruirCharts();

    actualizarGrafica('graficaSuelo', horas, data.map(d => d.suelo || 0), 'Humedad Suelo %', colores.suelo);
    actualizarGrafica('graficaTemp', horas, data.map(d => d.temperatura || 0), 'Temperatura °C', colores.temp);
    actualizarGrafica('graficaAire', horas, data.map(d => d.aire || 0), 'Humedad Aire %', colores.aire);
    actualizarGrafica('graficaLuz', horas, data.map(d => d.luz || 0), 'Nivel Luz %', colores.luz);

    //GRÁFICA COMPLETA
    const canvasCompleta = document.getElementById('graficaCompleta');
    if (canvasCompleta) {
      charts.graficaCompleta = new Chart(canvasCompleta, {
        type: 'line',
        data: {
          labels: horas,
          datasets: [
            { label: 'Suelo', data: data.map(d => d.suelo || 0), borderColor: colores.suelo },
            { label: 'Temp', data: data.map(d => d.temperatura || 0), borderColor: colores.temp },
            { label: 'Aire', data: data.map(d => d.aire || 0), borderColor: colores.aire },
            { label: 'Luz', data: data.map(d => d.luz || 0), borderColor: colores.luz }
          ]
        },
        options: configBase
      });
    }

  } catch (error) {
    console.error(error);
    mostrarError("Error cargando datos");
  }
}

//EVENTO FECHA
document.getElementById("fecha").addEventListener("change", async (e) => {
  const fecha = e.target.value;
  if (!fecha) return;

  mostrarLoading();
  await cargarDatos(fecha);
});

//CARGA INICIAL
document.addEventListener('DOMContentLoaded', () => {
  const hoy = new Date().toISOString().split('T')[0];
  document.getElementById('fecha').value = hoy;
  cargarDatos(hoy);
});
