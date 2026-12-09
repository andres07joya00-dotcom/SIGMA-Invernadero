# Puesta en marcha

## Servidor y almacenamiento

1. Instala las dependencias y arranca el servidor con los comandos del [README](../README.md). El proceso escucha en el puerto 3000 y sirve las cuatro páginas desde `public/`.
2. La configuración original conecta con el broker MQTT de HiveMQ y con el proyecto Supabase de SIGMA. Para utilizar tu propio Supabase, define `SUPABASE_URL` y `SUPABASE_KEY` en el entorno del proceso antes de ejecutar `npm start`.
3. En tu proyecto de Supabase prepara la tabla `datos` con `suelo` y `luz` enteros, `aire` y `temperatura` numéricos y `created_at` con fecha de creación automática. La tabla `imagenes` necesita `nombre` y `url` de tipo texto y su propio `created_at` automático. Crea además el bucket público `imagenes` para que la galería pueda cargar cada JPEG por URL. La clave del servidor requiere permisos de lectura e inserción sobre esas tablas y de carga en ese bucket.
4. Abre la portada, entra al panel y consulta las gráficas o la galería. El panel muestra `--` mientras espera lecturas válidas. En un montaje independiente, usa un broker o temas MQTT propios en el servidor y en tu copia del sketch para que las órdenes lleguen solo a tus placas.

## FireBeetle

Abre [INVERNADERO.ino](../firmware/INVERNADERO/INVERNADERO.ino) en Arduino IDE o copia el archivo completo en un sketch del mismo nombre. Instala el soporte de placas ESP32 de Espressif y las bibliotecas PubSubClient, DHT sensor library de Adafruit (con sus dependencias) y Adafruit NeoPixel. Selecciona la placa compatible con tu FireBeetle y su puerto, configura el Wi-Fi en tu copia y carga el sketch. El [circuito](circuito.md) usa números GPIO.

## ESP32-CAM

Abre [CAMARA.ino](../firmware/CAMARA/CAMARA.ino) como proyecto independiente y selecciona AI Thinker ESP32-CAM. El soporte ESP32 incluye las bibliotecas de cámara, Wi-Fi y HTTP. Configura la red y `serverUrl` en tu copia. La dirección debe terminar en `/upload` y ser alcanzable desde la placa. Para un servidor en tu computador, usa la IP del computador en la red local y el puerto 3000. Carga el sketch mediante la base USB o el adaptador de programación y reinicia en modo normal.

## Primera lectura

Con ambas placas conectadas, abre el panel y compara la humedad del suelo y la luz al cambiar las condiciones de los sensores. En la galería, busca la foto después del primer intervalo de captura de un minuto. El historial empieza a llenarse cuando el servidor reúne lecturas válidas de suelo, aire, temperatura y luz.
