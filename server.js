const express = require("express");
const mqtt = require("mqtt");
const cors = require("cors");
const path = require("path");
const supabase = require("./src/supabase");
const imagenes = require("./src/imagenes");
const historial = require("./src/historial");
const invernadero = require("./src/invernadero");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const client = mqtt.connect("mqtt://broker.hivemq.com");
invernadero(app, client, supabase);
imagenes(app, supabase);
historial(app, supabase);

app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});
