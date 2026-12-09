#include "esp_camera.h"
#include <WiFi.h>
#include <HTTPClient.h>


const char* ssid = "NokiaG21";
const char* password = "joyita24";

const char* serverUrl = "https://esp32-server-5zjg.onrender.com/upload";

// ⏱️ intervalo (1 minuto)
unsigned long lastCapture = 0;
const long intervalo = 60000;

// 💡 LED PILOTO
#define LED_PIN 12

// CONFIGURACIÓN CÁMARA (AI THINKER)
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27

#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

// 📷 INICIALIZAR CÁMARA
void startCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;

  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;

  // 🔥 CONFIG CLAVE (estable)
  config.frame_size = FRAMESIZE_QVGA;
  config.jpeg_quality = 12;
  config.fb_count = 1;

  if (esp_camera_init(&config) != ESP_OK) {
    Serial.println("❌ Error iniciando cámara");
    return;
  }

  Serial.println("✅ Cámara lista");
}

// 📡 ENVIAR FOTO
bool enviarFoto() {
  camera_fb_t * fb = esp_camera_fb_get();

  if (!fb) {
    Serial.println("❌ Error capturando imagen");
    return false;
  }

  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "image/jpeg");

  int httpResponseCode = http.POST(fb->buf, fb->len);

  Serial.print("Respuesta servidor: ");
  Serial.println(httpResponseCode);

  esp_camera_fb_return(fb);
  http.end();

  return (httpResponseCode > 0);
}

// 🌐 WIFI CON LED INDICADOR
void conectarWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Conectando WiFi");

  bool ledState = false;

  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");

    // 🔁 Parpadeo
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState);
  }

  // ✅ Conectado → LED fijo
  digitalWrite(LED_PIN, HIGH);
load:0x40078000,len:16612
  Serial.println("\n✅ WiFi conectado");
}

// SETUP
void setup() {
  Serial.begin(115200);

  // 💡 CONFIG LED
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  conectarWiFi();
  startCamera();
}

// LOOP
void loop() {
  unsigned long now = millis();

  if (now - lastCapture > intervalo) {
    lastCapture = now;

    Serial.println("📸 Tomando foto...");

    bool ok = enviarFoto();

    if (!ok) {
      Serial.println("🔁 Reintentando...");
      delay(3000);
      enviarFoto();
    }
  }
}