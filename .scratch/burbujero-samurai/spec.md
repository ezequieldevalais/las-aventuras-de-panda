# Spec: el Show del Burbujero, con saltos y corte de samurái

Status: ready-for-agent

Reemplaza la coreografía del Show del Burbujero descrita en `.scratch/cueva/spec.md` (historias 36 y 37).

## Problem Statement

El Show del Burbujero es quieto y poco vistoso: Panda atrapa las burbujas casi sin moverse del lugar, las burbujas son aros lisos teñidos de muchos colores y el final es una explosión sin gracia.

## Solution

Panda sopla un momento, sale a saltar de un lado a otro de la pantalla aplastando burbujas con las dos patas, se pone una armadura de samurái y las termina a todas con dos garras cruzadas, con la pausa y el estallido de un corte de anime. Las burbujas pasan a ser celestes y blancas, transparentes y con más detalle.

| Momento | Desde (s) | Qué pasa |
|---|---|---|
| Soplido | 0 | Panda sopla y las burbujas llenan la pantalla |
| Saltos | 1,5 | Zigzag por el aire aplastando unas 8 burbujas |
| Cambio | 6 | Destello y aparece la armadura |
| Corte | 6,8 | Pantalla oscura, brillo en los ojos, tajo en X |
| Silencio | 8 | Quieta, de espaldas al corte |
| Estallido | 8,5 | Las burbujas partidas revientan juntas |
| Vuelta | 9,5 | Sin la armadura, donde estaba |

Los tiempos son de partida y se ajustan mirando la tira de film.

## User Stories

1. Como jugador, quiero ver a Panda soplar el Burbujero un momento, para entender de dónde salen las burbujas.
2. Como jugador, quiero que las burbujas llenen toda la pantalla mientras sopla, para que el juego con ellas se vea grande.
3. Como jugador, quiero que las burbujas sean celestes y blancas, para que se vean como burbujas y no como globos de colores.
4. Como jugador, quiero ver el fondo a través de las burbujas, para que parezcan transparentes.
5. Como jugador, quiero que tengan un borde fino, un brillo en medialuna y un destello chico, para que se vean con detalle.
6. Como jugador, quiero que tengan tamaños variados, para que la pantalla no se vea como una grilla.
7. Como jugador, quiero que Panda salte de burbuja en burbuja de un lado a otro de la pantalla, para que el Show tenga movimiento.
8. Como jugador, quiero ver a Panda levemente de costado, en tres cuartos y con los dos ojos a la vista, para que se note hacia dónde salta.
9. Como jugador, quiero que aplaste cada burbuja con las dos patas de adelante, para que se sienta el golpe.
10. Como jugador, quiero que cada burbuja aplastada reviente en celeste y blanco con su sonido, para que cada acierto se note.
11. Como jugador, quiero que Panda no necesite piso durante los saltos, para que el Show se vea igual en la repisa de la trepada.
12. Como jugador, quiero que antes del final aparezca un destello y Panda quede con armadura de samurái, para que el remate se anuncie.
13. Como jugador, quiero verle una armadura de placas azul oscuro con cordones rojos, para reconocerla como samurái.
14. Como jugador, quiero verle un casco con cuernos dorados y las orejas asomando, para que siga siendo Panda.
15. Como jugador, quiero verle una máscara que le tape el hocico y le deje los ojos a la vista, para que se vea el brillo antes del corte.
16. Como jugador, quiero verle una katana enfundada en la espalda que nunca desenvaina, porque corta con las garras.
17. Como jugador, quiero que la pantalla se oscurezca y le brillen los ojos antes de atacar, para que se cree suspenso.
18. Como jugador, quiero verla cruzar la pantalla de un saltazo, para que el corte se sienta rapidísimo.
19. Como jugador, quiero ver dos garras gigantes cruzadas en X, cada una con sus tres rayas, para reconocer que es el zarpazo de Panda.
20. Como jugador, quiero que Panda quede quieta de espaldas al corte durante medio segundo de silencio, como en un anime.
21. Como jugador, quiero que las burbujas aparezcan partidas al medio y después revienten todas juntas, para que el final pegue.
22. Como jugador, quiero que al terminar no quede ninguna burbuja ni marca en la pantalla.
23. Como jugador, quiero que Panda pierda la armadura y vuelva a donde estaba con la misma velocidad, para seguir la Partida sin sorpresas.
24. Como jugador, quiero que el Show siga durando 10 segundos, sin control ni daño, como los otros.
25. Como jugador, quiero que la pausa congele el Show en cualquier momento, incluso en medio del corte.
26. Como jugador con Alas de vampiro, quiero que se sigan viendo durante todo el Show, también con la armadura.
27. Como jugador en el teléfono, quiero que se vea entero y claro a 844 × 390.
28. Como jugador, quiero que funcione igual agarrando el Burbujero mirando a la izquierda o a la derecha.

## Implementation Decisions

- Cambia la coreografía del Show del Burbujero y sus dibujos. El contrato de un Show, las reglas, la activación del Secreto y la duración no cambian.
- El Show sigue animando solo el títere, con tweens, reloj y actualización de la escena, para que la Pausa lo congele.
- Arte pixel nuevo y original: la burbuja (de 14 × 14 a unos 22 × 22), la burbuja partida, la pose de tres cuartos aplastando (patas abiertas y cerradas), la armadura, la máscara, el casco y la katana, y las poses del corte.
- Cada pose nueva de Panda tiene su versión con Alas de vampiro, como las demás poses de los Shows.
- La pose de tres cuartos se dibuja mirando a la derecha y se espeja.
- La burbuja no se tiñe: sus colores (blanco y celestes) van en el dibujo, y su interior es semitransparente.
- "De espaldas al corte" es Panda mirando hacia afuera de la X; no hace falta un dibujo desde atrás.
- Las garras en X usan el mismo dibujo de tres rayas del Golpe de gatito, o uno con su misma forma, en grande. El Golpe de gatito no cambia.
- Las burbujas cubren la vista de la cámara, como hoy, también con la cámara arriba en la trepada.
- El frasco del Burbujero y la música quedan igual. Sin dependencias nuevas.

## Testing Decisions

Una buena prueba mira lo que ve el jugador, no los tweens ni los tiempos internos. No se agrega ninguna costura nueva.

- **Pruebas de dibujos (existentes):** las grillas nuevas son rectangulares, usan solo colores de la paleta, y cada pose de los Shows tiene su versión con Alas. Antecedente: las pruebas del arte de Panda y de los Secretos.
- **Tira de film:** la coreografía completa en una captura, con un acercamiento a Panda para la pose de costado y la armadura.
- **Chrome:** agarrar el Burbujero jugando, con la cámara arriba, y comprobar que Panda sigue desde donde estaba; pausar en medio del Show; repetir a 844 × 390 con `?touch`.
- Las pruebas de reglas del Show siguen pasando sin cambios.

## Out of Scope

- Controlar a Panda durante el Show.
- Cambiar los otros Shows, la ubicación del Burbujero o la música.
- Que la armadura se vea fuera del Show o dé algún poder.

## Further Notes

- La forma exacta de la armadura y de la máscara es propuesta, no conversada en detalle.
- El glosario ya dice que Panda aplasta las burbujas.
