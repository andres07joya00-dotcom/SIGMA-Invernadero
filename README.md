# SIGMA · Invernadero inteligente

Construimos el **Sistema Integrado de Gestión y Monitoreo Agroambiental** para observar qué pasa dentro del invernadero y manejar el riego, la ventilación y la luz desde un navegador. Con la FireBeetle medimos el suelo, el aire y la iluminación. Con la ESP32-CAM tomamos una foto por minuto para poder comparar el cultivo a lo largo del día.



## Poner en marcha el panel

Con Git, Node.js 22 LTS (22.12 o superior) y npm instalados, ejecuta:

```sh
git clone https://github.com/andres07joya00-dotcom/SIGMA-Invernadero.git
cd SIGMA-Invernadero
npm ci
npm start
```

En PowerShell puedes usar `npm.cmd ci` y `npm.cmd start`. En cada sketch, reemplaza `TU_RED` y `TU_CLAVE` por los datos de tu Wi-Fi antes de cargarlo.

Abre [la portada local](http://localhost:3000). Desde el panel puedes consultar los sensores, enviar órdenes a los actuadores, consultar gráficas por fecha y reproducir las fotos como una secuencia. El modelo 3D, las gráficas y los servicios remotos requieren acceso a Internet. La [guía de puesta en marcha](docs/puesta-en-marcha.md) explica cómo conectar las placas y elegir el proyecto de Supabase.

## Cómo organizamos el repositorio

| Ruta | Qué encontrarás |
| --- | --- |
| [firmware/INVERNADERO](firmware/INVERNADERO/INVERNADERO.ino) | Sketch completo para la FireBeetle |
| [firmware/CAMARA](firmware/CAMARA/CAMARA.ino) | Sketch completo para la ESP32-CAM AI Thinker |
| [server.js](server.js) y [src/](src/) | Arranque, comunicación MQTT, historial y almacenamiento de fotos |
| [public/](public/) | Portada, panel con el modelo 3D, gráficas y galería. Cada página carga su CSS y JavaScript |
| [docs/](docs/) | Arquitectura, circuito y puesta en marcha |

## Documentación

- [Arquitectura y recorrido de los datos](docs/arquitectura.md)
- [Circuito, alimentación y tabla de pines](docs/circuito.md)
- [Preparar el servidor y cargar cada placa](docs/puesta-en-marcha.md)
- [Equipo y comités](AUTHORS.md) · [Cómo contribuir](CONTRIBUTING.md) · [Cambios de la versión](CHANGELOG.md)

El código y la documentación del equipo se distribuyen bajo la [licencia MIT](LICENSE). Las bibliotecas y los recursos de terceros conservan sus propias licencias.
