#include <WiFi.h>
#include <PubSubClient.h>
#include "DHT.h"
#include <Adafruit_NeoPixel.h>

// Pines
#define rele 19
#define releVentilador 22
#define sensor 34

#define ldr1 36
#define ldr2 39
#define ldr3 35
#define ldrExteriorDigital 23

#define DHTPIN 21
#define DHTTYPE DHT11 

// LED STRIP
#define PIN_LED 18
#define NUM_LEDS 36

int estadoLed = 0;

int contadorLuz = 0;

DHT dht(DHTPIN, DHTTYPE);
Adafruit_NeoPixel tira(NUM_LEDS, PIN_LED, NEO_GRB + NEO_KHZ800);

// WiFi y MQTT
const char* ssid = "NokiaG21";
const char* password = "joyita24";
const char* mqtt_server = "broker.hivemq.com";

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastMsg = 0;
const int intervalo = 2000;

// WiFi
void setup_wifi() {
  Serial.println("Conectando a WiFi...");
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi conectado");
}

// MQTT callback
void callback(char* topic, byte* payload, unsigned int length) {

  String message;

  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.print("Mensaje recibido: ");
  Serial.println(message);

  // BOMBA
  if (String(topic) == "esp32/bomba") {
    if (message == "ON") {
      digitalWrite(rele, LOW);
      client.publish("esp32/bomba_estado", "ON", true);
      Serial.println("BOMBA ENCENDIDA");
    } 
    else if (message == "OFF") {
      digitalWrite(rele, HIGH);
      client.publish("esp32/bomba_estado", "OFF", true);
      Serial.println("BOMBA APAGADA");
    }
  }

  // VENTILADOR
  if (String(topic) == "esp32/ventilador") {
    if (message == "ON") {
      digitalWrite(releVentilador, LOW);
      client.publish("esp32/ventilador_estado", "ON", true);
      Serial.println("VENTILADOR ENCENDIDO");
    } 
    else if (message == "OFF") {
      digitalWrite(releVentilador, HIGH);
      client.publish("esp32/ventilador_estado", "OFF", true);
      Serial.println("VENTILADOR APAGADO");
    }
  }


  if (String(topic) == "esp32/color") {

    int r, g, b;
    sscanf(message.c_str(), "%d,%d,%d", &r, &g, &b);

    for (int i = 0; i < NUM_LEDS; i++) {
      tira.setPixelColor(i, tira.Color(r, g, b));
    }

    tira.show();

    if (r == 0 && g == 0 && b == 0) {
      client.publish("esp32/led_estado", "OFF", true);
    } else {
      client.publish("esp32/led_estado", "ON", true);
    }

    Serial.print("Color recibido: ");
    Serial.println(message);
  }
}
// Reconnect
void reconnect() {
  while (!client.connected()) {
    Serial.print("Conectando a MQTT...");

    if (client.connect("ESP32_BOMBA")) {
      Serial.println("conectado");
      client.subscribe("esp32/bomba");
      client.subscribe("esp32/ventilador");
      client.subscribe("esp32/color");
    } else {
      Serial.print("Error:");
      Serial.println(client.state());
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(rele, OUTPUT);
  digitalWrite(rele, HIGH);

  pinMode(releVentilador, OUTPUT);
  digitalWrite(releVentilador, HIGH);
  pinMode(ldrExteriorDigital, INPUT);

  dht.begin();
  // LED
  tira.begin();
  tira.show(); 

  setup_wifi();
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }

  client.loop();

  unsigned long now = millis();

  if (now - lastMsg > intervalo) {
    lastMsg = now;

    // 🌱 HUMEDAD SUELO
    int valor = 0;
    for (int i = 0; i < 10; i++) {
      valor += analogRead(sensor);
      delay(10);
    }
    valor /= 10;

    char msg1[10];

    if (valor < 200 || valor > 4000) {
      strcpy(msg1, "--");
    } else {
      int seco = 3650;
      int mojado = 1200;

      int humedadSuelo = map(valor, mojado, seco, 100, 0);
      humedadSuelo = constrain(humedadSuelo, 0, 100);

      sprintf(msg1, "%d", humedadSuelo);
    }

    client.publish("esp32/humedad_suelo", msg1, true);

    // 🌡️ DHT
    float humedadAmb = dht.readHumidity();
    float temperatura = dht.readTemperature();

    char msg2[10];
    char msg3[10];

    if (isnan(humedadAmb) || isnan(temperatura)) {
      strcpy(msg2, "--");
      strcpy(msg3, "--");
    } else {
      dtostrf(humedadAmb, 4, 1, msg2);
      dtostrf(temperatura, 4, 1, msg3);
    }

    client.publish("esp32/humedad_amb", msg2, true);
    client.publish("esp32/temperatura", msg3, true);

    // ☀️ LUZ INTERIOR
    int sumaInterior = 0;

    for (int i = 0; i < 5; i++) {

      sumaInterior += analogRead(ldr1);
      sumaInterior += analogRead(ldr2);
      sumaInterior += analogRead(ldr3);

      delay(5);
    }

    // 3 sensores × 5 lecturas = 15
    int promedioInterior = sumaInterior / 15;

    int luzInterior = map(promedioInterior, 0, 4095, 0, 100);
    luzInterior = constrain(luzInterior, 0, 100);

    char msg4[10];

    if (luzInterior <= 5) {
      contadorLuz++;
    } else {
      contadorLuz = 0;
    }

    if (contadorLuz >= 10) {
      strcpy(msg4, "--");
    } else {
      sprintf(msg4, "%d", luzInterior);
    }

    client.publish("esp32/luz", msg4, true);

    // ☀️ ESTADO LUZ EXTERIOR DIGITAL
    int estadoExterior = digitalRead(ldrExteriorDigital);

    char msgExterior[20];

    // NOCHE
    if (estadoExterior == HIGH) {

      strcpy(msgExterior, "NOCHE");
    }

    // DÍA O MEDIO DÍA
    else {

      // usamos luz interior para clasificar
      if (luzInterior < 35) {
        strcpy(msgExterior, "MEDIO");
      }
      else {
        strcpy(msgExterior, "DIA");
      }
    }
    client.publish("esp32/luz_exterior", msgExterior, true);

    // DEBUG
    Serial.print("RAW suelo: ");
    Serial.print(valor);
    Serial.print(" | Suelo: ");
    Serial.print(msg1);
    Serial.print(" | Aire: ");
    Serial.print(msg2);
    Serial.print(" | Temp: ");
    Serial.print(msg3);
    Serial.print(" | Luz Int: ");
    Serial.print(msg4);
    Serial.print(" | Luz Ext: ");
    Serial.println(msgExterior);
  }
}