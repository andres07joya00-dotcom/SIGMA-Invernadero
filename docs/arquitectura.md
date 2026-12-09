# Arquitectura de SIGMA

La FireBeetle y la cámara trabajan de forma independiente. Si la cámara pierde la red, la FireBeetle puede seguir publicando mediciones. El servidor reúne ambas fuentes para que el panel muestre el estado actual y permita consultar registros anteriores.

```mermaid
flowchart LR
  S[Sensores] --> F[FireBeetle]
  F <-->|Wi-Fi · MQTT| M[Broker HiveMQ]
  M <-->|Medidas, estados y órdenes| N[Servidor Node.js]
  F --> A[Relés y tira RGB]
  C[ESP32-CAM] -->|HTTP POST /upload · JPEG| N
  N -->|JPEG| B[Supabase Storage]
  N <-->|Promedios y referencias de imágenes| D[Tablas de Supabase]
  P[Panel web] <-->|HTTP| N
  B -->|Imagen por URL| P
```

## Del sensor a la gráfica

Cada dos segundos la FireBeetle inicia una ronda de lectura. Promediamos diez muestras del sensor de suelo y convertimos la lectura a porcentaje con los puntos de calibración del sketch (1200 mojado y 3650 seco). El DHT11 entrega humedad relativa y temperatura. Para la luz interior promediamos quince muestras, cinco por canal, y expresamos el resultado de 0 a 100. El módulo exterior y el nivel interior permiten distinguir `DIA`, `MEDIO` y `NOCHE`.

En [invernadero.js](../src/invernadero.js) recibimos los temas `esp32/humedad_suelo`, `esp32/humedad_amb`, `esp32/temperatura`, `esp32/luz` y `esp32/luz_exterior`. Cada mensaje MQTT agrega al búfer los últimos cuatro valores numéricos disponibles cuando todos tienen lectura. Cada minuto guardamos su promedio en la tabla `datos`. Al consultar `/datos`, una señal que lleva más de diez segundos sin actualizarse aparece como `--`.

## Del panel al actuador

Los botones de bomba y ventilador alternan el estado solicitado. El servidor publica la orden `ON` u `OFF` y la placa conmuta el relé. El selector de color envía tres componentes RGB a la tira de 36 píxeles. La FireBeetle devuelve el estado de cada salida en los temas `esp32/bomba_estado`, `esp32/ventilador_estado` y `esp32/led_estado`. Ese estado indica qué orden aplicó la placa. El montaje carece de sensores de caudal o giro que midan la respuesta mecánica.

## De la cámara a la galería

La ESP32-CAM captura un JPEG cada minuto y lo envía a `POST /upload`. Si el envío falla, hace un segundo intento tras tres segundos. El servidor guarda la foto en el bucket `imagenes` y registra el nombre y la URL en la tabla del mismo nombre. La galería consulta los registros por fecha y usa las imágenes para reproducir la secuencia.

| Operación del panel | Ruta |
| --- | --- |
| Lecturas y conexión | `GET /datos`, `GET /estado` |
| Activar riego o ventilación, seleccionar color | `POST /bomba`, `POST /ventilador`, `POST /color` |
| Consultar mediciones | `GET /fechas`, `GET /historial`, `GET /historial/:fecha` |
| Consultar fotografías | `GET /imagenes`, `GET /imagenes/:fecha` |

Para las rutas por fecha usamos el formato `AAAA-MM-DD`.
