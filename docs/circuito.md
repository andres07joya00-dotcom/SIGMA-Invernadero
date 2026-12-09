# Circuito del invernadero

## Alimentación

Usamos un cargador de **12 V y 5 A** para las cargas y una powerbank para alimentar los dos micros por sus conexiones micro-USB. Los dos LM2596 reciben los mismos 12 V en sus entradas. Ajustamos sus salidas por separado: uno entrega **5 V** y el otro **3,3 V**. Al reproducir el montaje, conserva separadas esas dos salidas y une la referencia GND de las señales con GND de la FireBeetle.

```mermaid
flowchart LR
  V[Fuente 12 V · 5 A] --> R1[Contacto del relé de riego]
  V --> R2[Contacto del relé de ventilación]
  R1 --> P[Bomba 12 V]
  R2 --> F[Ventilador 12 V · 80 × 80 × 25 mm]
  V --> L5[LM2596 · 5 V]
  V --> L3[LM2596 · 3,3 V]
  L5 --> LED[Tira RGB]
  L3 --> S[Sensores y divisores de luz]
  PB[Powerbank] -->|USB| ESP[FireBeetle ESP32-WROOM-32D]
  PB -->|USB del adaptador o base| CAM[ESP32-CAM AI Thinker]
```

## Señales de la FireBeetle

| Componente | Señal en el montaje | GPIO |
| --- | --- | ---: |
| Sensor capacitivo de humedad del suelo V2.0 | Salida analógica | 34 |
| DHT11 | Datos de humedad del aire y temperatura | 21 |
| Fotoceldas interiores de 10 mm | Salida de los divisores LDR1, LDR2 y LDR3, respectivamente | 36, 39, 35 |
| Sensor de luz digital exterior | Salida digital DO | 23 |
| Módulo relé de la minibomba de 12 V | IN, activo en bajo | 19 |
| Módulo relé del ventilador | IN, activo en bajo | 22 |
| Tira RGB direccionable de 5 V | DIN, 36 píxeles en orden GRB | 18 |

Usamos cuatro fotoceldas de 10 mm en el montaje. El [sketch de la FireBeetle](../firmware/INVERNADERO/INVERNADERO.ino) lee tres canales analógicos de luz interior. La cuarta fotocelda no tiene una entrada individual asignada en el programa. El módulo digital exterior tiene su propia entrada.

Para reproducir cada canal analógico, usamos **220 Ω** en este esquema. La fotocelda varía su resistencia con la luz. La resistencia fija cierra el divisor hacia tierra y el ESP32 mide la tensión del punto intermedio. El promedio de muestras se hace en el programa.

```text
3,3 V ── fotocelda ──┬── GPIO analógico
                     └── 220 Ω ── GND
```

## Cableado de actuadores

- **Bomba y ventilador.** Para cada carga, lleva +12 V al borne COM de su relé y conecta NO al positivo de la carga. El negativo vuelve a la fuente. Así la carga queda apagada en reposo. Alimenta la bobina de cada módulo a la tensión marcada en él y usa una entrada IN compatible con los 3,3 V de la FireBeetle. En el sketch, HIGH deja el relé en reposo y LOW lo activa.
- **Iluminación.** Conecta 5 V y GND a la entrada de alimentación de la tira y GPIO 18 a DIN en el extremo de entrada. El retorno de señal comparte GND con la FireBeetle.
- **Sensores.** Mantén las señales que recibe el ESP32 dentro de 0–3,3 V. En el DHT11, DATA necesita una resistencia hacia 3,3 V si el módulo no la incorpora.

## Cámara

La cámara usa el conector de su propia placa AI Thinker. El sketch configura XCLK en GPIO 0, el bus de control en 26 y 27, y los ocho datos D0–D7 en 5, 18, 19, 21, 36, 39, 34 y 35. VSYNC, HREF y PCLK usan 25, 23 y 22. PWDN usa 32 y el indicador de conexión usa 12. Estos números pertenecen a la ESP32-CAM, que intercambia las fotos con el servidor por Wi-Fi.
