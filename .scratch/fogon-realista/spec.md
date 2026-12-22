# Las aventuras de Panda: Fogón realista

Status: ready-for-agent

## Problem Statement

El fuego del Fogón se siente falso, sobre todo en la llamarada: es una cinta lisa y simétrica que se hamaca de lado a lado, con 3 cuadros en bucle y contorno negro. Los objetos que lo rodean son muy simples y el fuego no afecta nada a su alrededor.

## Solution

La llamarada pasa a ser una llama viva, con lenguas que suben, se estiran y se desprenden, sin repetirse. La brasa y el aviso quedan como están. El fuego ilumina, chispea y echa humo, y la base, la carpa, la leña y el Fogonero se rediseñan. El juego no cambia: mismo hitbox, mismos tiempos y mismo daño.

## User Stories

1. Como jugador, quiero que la llamarada se mueva hacia arriba como un fuego, para que se sienta real.
2. Como jugador, quiero que las lenguas se estiren, se corten y desaparezcan, para que no parezca un dibujo en bucle.
3. Como jugador, quiero una llamarada sin contorno negro y de base ancha, para que no parezca sólida.
4. Como jugador, quiero que la llamarada llene el alto y el ancho de la zona que daña, para que lo que veo sea lo que me quema.
5. Como jugador, quiero que la llamarada crezca rápido desde el aviso y baje suave hasta la brasa, para que no haya un salto de imagen.
6. Como jugador, quiero que la brasa y el aviso se vean como hoy, porque me gustan.
7. Como jugador, quiero que dos Fogones no se muevan igual, para que no se noten copiados.
8. Como jugador, quiero un resplandor que parpadee sobre el suelo y el aire, chico en la brasa y grande en la llamarada, para que el fuego esté en el lugar.
9. Como jugador, quiero que de Noche el resplandor se note más, para que el Fogón ilumine.
10. Como jugador, quiero chispas que suban, para que el fuego tenga vida.
11. Como jugador, quiero un humo tenue, que no tape a Panda, los premios ni los peligros.
12. Como jugador, quiero un anillo de piedras con leños cruzados en la base, para que se vea como un fogón de campamento.
13. Como jugador, quiero una carpa con volumen, costuras, parantes y vientos con estacas.
14. Como jugador, quiero leña con corteza y vetas.
15. Como jugador, quiero un Fogonero con más detalle en la cara, la ropa y las piernas.
16. Como jugador, quiero que el Fogonero atice el fuego con su palo, para que la escena esté viva.
17. Como jugador, quiero que el Fogonero se eche atrás en la llamarada, para leer mejor el peligro.
18. Como jugador, quiero que nada de lo nuevo sea sólido ni dañe.
19. Como jugador, quiero saltar el Fogón en la brasa igual que hoy.
20. Como jugador en el celular, quiero que el juego siga fluido y el fuego se lea bien.
21. Como jugador, quiero que el fuego se detenga al pausar.

## Implementation Decisions

- **Hitbox y ciclo:** no se tocan (36 × 200, y 30 de alto fuera de la llamarada; el ciclo brasa, aviso y llamarada de las reglas).
- **Llamarada:** se calcula mientras se juega, en un módulo de arte sin Phaser que recibe el tiempo y la altura actual y devuelve la grilla del cuadro (22 × 105, 2 px por celda). Ruido suave que sube, recortado sobre una silueta de base ancha. Cada Fogón usa su propia semilla. Unos 30 cuadros por segundo.
- **Brasa y aviso:** los cuadros actuales, con su contorno y sus chispas. La animación de brasa conserva su nombre: el script de playtest la usa para saber cuándo saltar.
- **Transiciones:** la altura de la llama viva tiende a su objetivo, rápido al subir y más lento al bajar. Al volver la brasa, se ve la brasa y la llama viva se achica encima hasta desaparecer (unos 0,3 s, ya sin daño a esa altura).
- **La llama descartada:** la simulación del Doom deja rayas sueltas en una llama tan alta y angosta.
- **Resplandor, humo y chispas:** decorado puro, con lo que ya trae Phaser o la misma grilla de píxeles; sin dependencias nuevas. El tinte del terreno no se aplica al fuego.
- **Objetos:** mismo lugar y tamaño parecido, dentro del espacio libre que ya tiene cada Fogón. La carpa sigue en colores fríos para no confundirse con fuego.
- **Forma de la llama** (del prototipo aprobado; `u` es la altura de la celda sobre la altura actual de la llama, `h` la celda desde los leños, `rise` crece `18 + alto * 0.75` celdas por segundo):

```js
lean = (noise(seed + h / 22 - rise / 22, t) - 0.5) * 7 * Math.min(1, u * 1.5);
n = 0.65 * noise(seed + x / 4.2, (h - rise) / 11) + 0.35 * noise(x / 2.3, (h - rise * 1.5) / 6 + seed);
d = Math.abs(x - 10.5 - lean) / (9.5 - 4.5 * Math.min(1, u));
heat = u > 1.06 ? 0 : 1.08 - 0.65 * u - 0.75 * d ** 3 - (n - 0.45) * (0.8 + 2.2 * u);
// altura: tall += (objetivo - tall) * min(1, dt * (objetivo > tall ? 9 : 4)); llamarada = 95 (no 101: filas y columnas se recortan y las puntas se afinan para no salir de la zona que daña)
// colores [calor mínimo, color, opacidad]
// [0.95 #fff3b0 1] [0.72 #ffd23f 1] [0.48 #f8941e 1] [0.26 #f26b1d 0.9] [0.09 #b3261e 0.6]
```

## Testing Decisions

- Un solo punto de prueba nuevo: la función de la llama, con pruebas de lo que se ve y no de la fórmula. La grilla mide lo que debe; en llamarada llega cerca del alto de la zona y se queda dentro; la base es más ancha que la punta; dos momentos distintos dan dibujos distintos; dos semillas también.
- Como referencia: las pruebas de las grillas de la Planta con espinas y de la Bandurria.
- El ciclo del Fogón ya está cubierto por las pruebas de las reglas y no cambia.
- A ojo, en Chrome: los tres niveles (sobre todo la Noche), una tira de cuadros de la llamarada, el playtest, y 844 × 390 con `?touch`.

## Out of Scope

- Cambiar el hitbox, los tiempos, la posición o la cantidad de Fogones.
- Rediseñar las llamas de brasa y aviso.
- Sonido del fuego.
- Luces o shaders que iluminen a Panda u otros personajes.

## Further Notes

- El glosario no cambia.
