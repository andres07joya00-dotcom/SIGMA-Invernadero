module.exports = function invernadero(app, client, supabase) {
  // CONTROL
  let ultimaLectura = 0;

  // VARIABLES
  let humedadSuelo = "--";
  let humedadAire = "--";
  let temperatura = "--";
  let luz = "--";
  let luzExterior = "--";

  // TIMESTAMPS
  let tSuelo = 0;
  let tAire = 0;
  let tTemp = 0;
  let tLuz = 0;
  let tLuzExterior = 0;

  // BUFFER PROMEDIO
  let buffer = [];

  // ACTUADORES
  let estados = {
    bomba: false,
    ventilador: false,
    luces: false
  };

  let estadoReal = {
    bomba: "--",
    ventilador: "--",
    led: "--"
  };

  let tBomba = 0;
  let tVentilador = 0;
  let tLed = 0;

  // MQTT CONNECT
  client.on("connect", () => {
    console.log("Conectado a MQTT");

    client.subscribe("esp32/humedad_suelo");
    client.subscribe("esp32/humedad_amb");
    client.subscribe("esp32/temperatura");
    client.subscribe("esp32/luz");
    client.subscribe("esp32/luz_exterior");

    client.subscribe("esp32/bomba_estado");
    client.subscribe("esp32/ventilador_estado");
    client.subscribe("esp32/led_estado"); //
  });

  // MQTT RECEIVE
  client.on("message", (topic, message) => {
    const data = message.toString();
    const now = Date.now();

    if (topic === "esp32/humedad_suelo") {
      humedadSuelo = data;
      tSuelo = now;
      ultimaLectura = now;
    }

    if (topic === "esp32/humedad_amb") {
      humedadAire = data;
      tAire = now;
    }

    if (topic === "esp32/temperatura") {
      temperatura = data;
      tTemp = now;
    }

    if (topic === "esp32/luz") {
      luz = data;
      tLuz = now;
    }

    if (topic === "esp32/luz_exterior") {
      luzExterior = data;
      tLuzExterior = now;
    }
    // BUFFER
    if (
      humedadSuelo !== "--" &&
      humedadAire !== "--" &&
      temperatura !== "--" &&
      luz !== "--"
    ) {
      buffer.push({
        suelo: parseInt(humedadSuelo),
        aire: parseFloat(humedadAire),
        temperatura: parseFloat(temperatura),
        luz: parseInt(luz),
      });
    }

    if (topic === "esp32/bomba_estado") {
      estadoReal.bomba = data;
      tBomba = now;
    }

    if (topic === "esp32/ventilador_estado") {
      estadoReal.ventilador = data;
      tVentilador = now;
    }

    if (topic === "esp32/led_estado") {
      estadoReal.led = data;
      tLed = now;
    }
  });

  // GUARDAR PROMEDIO EN SUPABASE
  setInterval(async () => {

    if (buffer.length === 0) return;

    let suma = { suelo: 0, aire: 0, temperatura: 0, luz: 0 };

    buffer.forEach(d => {
      suma.suelo += d.suelo;
      suma.aire += d.aire;
      suma.temperatura += d.temperatura;
      suma.luz += d.luz;
    });

    const n = buffer.length;

    const promedio = {
      suelo: Math.round(suma.suelo / n),
      aire: parseFloat((suma.aire / n).toFixed(1)),
      temperatura: parseFloat((suma.temperatura / n).toFixed(1)),
      luz: Math.round(suma.luz / n),
    };

    const { error } = await supabase
      .from("datos")
      .insert([promedio]);

    if (error) {
      console.error("❌ Error guardando:", error);
    } else {
      console.log("📦 Guardado en Supabase:", promedio);
    }

    buffer = [];

  }, 60000);

  // TIMEOUT
  function verificarTimeouts() {
    const now = Date.now();

    if (now - tSuelo > 10000) humedadSuelo = "--";
    if (now - tAire > 10000) humedadAire = "--";
    if (now - tTemp > 10000) temperatura = "--";
    if (now - tLuz > 10000) luz = "--";
    if (now - tLuzExterior > 10000) luzExterior = "--";

    if (now - tBomba > 10000) estadoReal.bomba = "--";
    if (now - tVentilador > 10000) estadoReal.ventilador = "--";
    if (now - tLed > 10000) estadoReal.led = "--";
  }

  // DATOS FRONTEND
  app.get("/datos", (req, res) => {
    verificarTimeouts();

    res.json({
      suelo: humedadSuelo,
      aire: humedadAire,
      temp: temperatura,
      luz: luz,
      luzExterior: luzExterior,
      actuadores: estadoReal
    });
  });

  // TOGGLE
  function toggle(dispositivo) {
    estados[dispositivo] = !estados[dispositivo];
    return estados[dispositivo] ? "ON" : "OFF";
  }

  // ACTUADORES
  app.post("/bomba", (req, res) => {
    const estado = toggle("bomba");
    client.publish("esp32/bomba", estado);
    res.json({ estado });
  });

  app.post("/ventilador", (req, res) => {
    const estado = toggle("ventilador");
    client.publish("esp32/ventilador", estado);
    res.json({ estado });
  });

  app.post("/color", (req, res) => {
    const { r, g, b } = req.body;

    const color = `${r},${g},${b}`;

    client.publish("esp32/color", color);

    res.json({ ok: true });
  });

  // ESTADO GENERAL
  app.get("/estado", (req, res) => {
    let ahora = Date.now();
    let conectadoESP32 = (ahora - ultimaLectura) < 10000;

    res.json({
      esp32: conectadoESP32,
      dispositivos: estados,
      actuadores: estadoReal
    });
  });
};
