let estadoColorLed = 0;
const PIN_SEGURIDAD = "0712";

//Fecha en tiempo real
setInterval(() => {
  document.getElementById("fecha").innerText =
    new Date().toLocaleString();
}, 1000);

//Sistema visual errores
function actualizarEstadoVisual(cardId, valor){
  const card = document.getElementById(cardId);
  const span = card.querySelector("span");

  if(valor === "--" || valor == null){
    card.classList.add("desconectado");
    span.innerText = "--";
  }else{
    card.classList.remove("desconectado");
    span.innerText = valor;
  }
}
function actualizarLuzExterior(valor){

  const box = document.getElementById("estadoLuzExterior");
  const texto = document.getElementById("textoLuzExterior");

  box.classList.remove("desconectado","noche","medio","dia");

  if(valor === "--" || valor == null){

    texto.innerText = "--";
    box.classList.add("desconectado");
    return;
  }

  texto.innerText = valor;

  if(valor === "NOCHE"){
    box.classList.add("noche");
  }
  else if(valor === "MEDIO"){
    box.classList.add("medio");
  }
  else if(valor === "DIA"){
    box.classList.add("dia");
  }
}

function irCamara() {
    if(!verificarPin()){
    return;
  }
  const btn = document.getElementById("btnCamara");
  btn.classList.add("activo");

  setTimeout(() => {
    window.location.href = "/camara.html";
  }, 150);
}

function verificarPin(){

  const ahora = Date.now();

  // revisar si ya está desbloqueado
  const accesoGuardado = localStorage.getItem("accesoInvernadero");

  if(accesoGuardado){

    const tiempoGuardado = parseInt(accesoGuardado);

    // 15 minutos = 900000 ms
    if((ahora - tiempoGuardado) < 900000){
      return true;
    }
  }

  // pedir PIN
  const pin = prompt("🔒 Ingrese el PIN de seguridad");

  if(pin === null){
    return false;
  }

  if(pin === PIN_SEGURIDAD){

    // guardar tiempo de acceso
    localStorage.setItem("accesoInvernadero", ahora);

    alert("✅ Acceso concedido por 15 minutos");

    return true;
  }

  alert("❌ PIN incorrecto");

  return false;
}
//sensores
setInterval(()=>{
  fetch("/datos")
  .then(r=>r.json())
  .then(data=>{
    actualizarEstadoVisual("cardSuelo", data.suelo);
    actualizarEstadoVisual("cardLuz", data.luz);
    actualizarLuzExterior(data.luzExterior);
    actualizarEstadoVisual("cardAire", data.aire);
    actualizarEstadoVisual("cardTemp", data.temp);
  })
  .catch(()=>{
    actualizarEstadoVisual("cardSuelo","--");
    actualizarEstadoVisual("cardLuz","--");
    actualizarLuzExterior("--");
    actualizarEstadoVisual("cardAire","--");
    actualizarEstadoVisual("cardTemp","--");
  });
},2000);

// 🔘 botones
function toggle(d){

  if(!verificarPin()){
    return;
  }

  if(d === "led"){

    fetch("/led",{method:"POST"})
    const panel = document.getElementById("panelColores");

    // Mostrar u ocultar panel
    panel.style.display =
      panel.style.display === "flex" ? "none" : "flex";

    return;
  }

  fetch("/"+d,{method:"POST"})
  .then(r=>r.json())
  .then(data=>actualizarBoton(d,data.estado));
}

function actualizarBoton(d,e){
  const btn = document.getElementById(
    d==="bomba"?"btnBomba":
    d==="ventilador"?"btnVent":"btnLuz"
  );
  btn.innerText = d+" "+e;
  btn.classList.toggle("activo", e==="ON");
}

function setColor(r,g,b){

  fetch("/color",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({r,g,b})
  });

  const btn = document.getElementById("btnLuz");

  btn.style.color = "white";

  if(r==255 && g==0 && b==0){
    btn.style.background = "red";
    btn.innerText = "Luces ROJO";
  }
  else if(r==0 && g==255 && b==0){
    btn.style.background = "green";
    btn.innerText = "Luces VERDE";
  }
  else if(r==0 && g==0 && b==255){
    btn.style.background = "blue";
    btn.innerText = "Luces AZUL";
  }
  else if(r==255 && g==255 && b==255){
    btn.style.background = "white";
    btn.style.color = "black";
    btn.innerText = "Luces BLANCO";
  }
  else if(r==255 && g==0 && b==255){
    btn.style.background = "purple";
    btn.innerText = "Luces MORADO";
  }
  else if(r==0 && g==0 && b==0){
    btn.style.background = "";
    btn.style.color = "white";
    btn.innerText = "Luces OFF";
  }

  // opcional: cerrar panel después de elegir
  document.getElementById("panelColores").style.display = "none";
}

function irGraficas() {
  window.location.href = "/graficas.html";
}

function irInicio() {
  window.location.href = "/";
}
//estado servidor
setInterval(()=>{
  fetch("/estado")
  .then(r=>r.json())
  .then(data=>{
    const est = document.getElementById("estadoServidor");

    if(data.esp32){
      est.innerText = "🟢 Servidor conectado";
      est.classList.remove("desconectado");
    }else{
      est.innerText = "🔴 ESP32 desconectado";
      est.classList.add("desconectado");
    }

    actualizarBoton("bomba", data.dispositivos.bomba?"ON":"OFF");
    actualizarBoton("ventilador", data.dispositivos.ventilador?"ON":"OFF");
  })
  .catch(()=>{
    estadoServidor.innerText="🔴 Sin conexión";
    estadoServidor.classList.add("desconectado");
  });
},2000);
