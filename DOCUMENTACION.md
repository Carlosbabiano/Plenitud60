# Plenitud 60+ — Documentación de la app

Aplicación web (una sola página, `index.html`) de ejercicio y nutrición pensada para
personas mayores de 60 años. Funciona como PWA: se puede instalar en el móvil y se usa
sin conexión. Todos los datos se guardan solo en el teléfono del usuario
(`localStorage`). La única excepción es el **ranking de constancia del grupo** (opcional):
si la persona se une a un grupo, la app envía a Supabase qué días se ha movido (solo la
fecha, nada más). Ver la sección «Ranking del grupo: servidor (Supabase)».

Este documento recoge **qué hace la app y todos los cambios que vamos haciendo**.
Se actualiza en cada cambio.

---

## Cómo está construida

- **Un único fichero**: `index.html` contiene el HTML, el CSS (dentro de `<style>`) y
  todo el JavaScript (dentro de `<script>`). No hay dependencias externas.
- **Imágenes**: avatares (generados con IA con la cara del usuario) de los
  ejercicios (`foto-*.jpg`, redimensionados a 760 px de alto y ~20 KB cada uno)
  e iconos (`icono*.png`, `apple-touch-icon.png`). Los **21 ejercicios** con foto tienen
  foto con la cara del usuario. La lista de qué imagen usa cada ejercicio
  está en el objeto `FOTOS` de `index.html`; si un ejercicio no está en `FOTOS`,
  se muestra el icono de su categoría (`ICONO_CAT`). Los 7 ejercicios añadidos el 2026-12-08
  (entrada 48) aún no tienen foto.
- **Mapa muscular** (`musculos.svg`): en la ficha de cada ejercicio, la tarjeta
  «Músculos que trabajas» muestra la lámina anatómica (frente y espalda) en vectorial, con
  todos los músculos en tono apagado y **encendidos en rojo, con su forma real**, los que
  trabaja el ejercicio. El SVG se carga una vez con `fetch` (`cargarMusculos()`) y se
  inserta en cada ficha (`pintarMapas()`), prefijando sus `id` para que no choquen. Cada
  músculo del dibujo lleva el atributo `data-m` con su grupo (pecho, biceps, antebrazo,
  abdominales, oblicuos, cuadriceps, tibial, hombros, trapecio, triceps, dorsales, lumbar,
  gluteos, isquiotibiales, gemelos); `data-mc` marca todo lo que es músculo. Al encender
  un grupo se añade la clase `on`. Colores en los tokens `--mus-*`. Cada figura dibuja
  medio cuerpo y la otra mitad es una copia espejo con `<use>`, por eso el CSS usa
  selectores de atributo globales (`[data-m].on`). Qué músculos trabaja cada ejercicio
  está en `MUSCULOS_EJ`. Si el dibujo no carga, se avisa y queda la lista de músculos.
  La lámina es *"Muscles front and back"* de Tomáš Kebert & umimeto.org (Wikimedia),
  **licencia CC BY-SA 4.0**: por eso se muestra el **crédito** bajo la figura
  (obligatorio; no quitar). El SVG se limpió de metadatos de Inkscape y se le añadieron
  los atributos `data-m` (obra derivada, misma licencia).
- **`manifest.json`**: configuración de la PWA (nombre, iconos, color).

### Secciones de la app (pestañas inferiores)
1. **Rutinas** — rutina de hoy según el plan semanal, rutinas pendientes y lista de
   todas las rutinas. Al final incluye la sección desplegable **«¿Por qué estos
   ejercicios?»** (4 pilares —fuerza, cardio, equilibrio, flexibilidad—, criterios de
   selección y en qué se basa, todo apoyado en la guía de actividad física de la OMS).
   Es HTML estático dentro de `#p-rutinas`; cada bloque abre/cierra con un `onclick`
   que alterna la clase `open` del `.acc` (mismo estilo que los acordeones de Nutrición).
2. **Ejercicios** — catálogo de ejercicios por categoría (Fuerza, Cardio, Equilibrio,
   Flexibilidad) con su ficha de detalle.
3. **Progreso** — sesiones, racha, objetivos OMS, ranking de constancia del grupo,
   test de forma física, logros, marcas, peso e historial, en tres pestañas: Mi semana, Mi forma física y Grupo y logros.
4. **Nutrición** — guía de dieta mediterránea (con notas para vegetarianos), tabla de frecuencias, día tipo y calculadora de proteína/IMC.
5. **Perfil** — altura, peso, molestias/condiciones y recordatorios en el calendario.

### Datos principales (en el JavaScript de `index.html`)
- `EJERCICIOS` — lista de ejercicios con sus pasos, dosis, contraindicaciones, etc.
- `ROUTINES` — rutinas (cada una es una lista de ejercicios con su duración: solo la parte
  principal). El calentamiento y la vuelta a la calma salen de `CALENTAMIENTO` y
  `VUELTA_CALMA` (versiones `normal` y `corto`); cada rutina puede pedir `cal`/`vc` con
  `'corto'`, una lista propia o `false`. `pasosDe(rutina)` une las tres fases.
- `PLAN_DEFAULT` — plan semanal por defecto (lunes a domingo).
- `EJ_TIEMPO` — conjunto de ejercicios que se cronometran (ver más abajo).
- `REPS_INFO` — series y repeticiones de cada ejercicio de repeticiones.
- `EQUIPOS`, `EQUIPO_EJ` — equipo que el usuario puede marcar en su perfil y qué ejercicios lo necesitan.

---

## Registro de cambios

### 2026-12-09

**51. Vídeos de abducción y caminar hacia atrás con Flow (primera tanda de los siete)**
Añadidos a `VIDEOS` `video-abduccion.mp4` y `video-atras.mp4` (Veo 3.1 Lite, 720p, 8 s, sin audio, bucle completo sin
`ini`/`fin`). Con los 50 puntos del día salieron cinco clips, todos con la foto del ejercicio como fotograma de inicio
y de fin y el prompt habitual («Lips sealed…», dos repeticiones en 8 s, cámara fija):
- **Aprobados:** abducción (baja y sube la pierna recta al lado, mano en la silla, boca cerrada en los 20 fotogramas) y
  caminar hacia atrás (de perfil, pasos en el sitio junto a la silla, mano en el respaldo, mirada al frente).
- **Rechazados (se repiten mañana con prompts más explícitos):** extensión de rodilla (la pierna apenas baja, no llega
  al suelo), caminar de lado (se queda en la postura abierta balanceándose, no da pasos; probar desde una foto con los
  pies juntos) y caminar sobre los talones (anda normal con las puntas en el suelo; el único clip que trajo pista de
  audio, por eso se descartó sin más).
- **Pendientes:** balanceo y ocho (no hubo puntos hoy) más los tres rechazados; después puntillas, hombros, tronco,
  tandem, caminar, escaleras y bici.
- Revisión con la hoja de fotogramas servida por Node (`hoja.html`, 20 fotogramas, modos cuerpo, cara y pies).

**50. Fotos de los siete ejercicios nuevos, gratis con Google Flow (Nano Banana)**
Los siete ejercicios del punto 48 ya tienen foto del mismo hombre (`foto-abduccion.jpg`, `foto-extrodilla.jpg`,
`foto-atras.jpg`, `foto-lado.jpg`, `foto-sobretalones.jpg`, `foto-balanceo.jpg`, `foto-ocho.jpg`), añadidas a `FOTOS`.
- **Cómo:** en Flow, el cuadro de creación en modo **Imagen** con **Nano Banana 2.1** cuesta **0 puntos** (se comprobó
  con la cuenta sin puntos: «La generación consumirá 0 puntos» y generó igual). Se usan como «ingredientes» (botón +
  → Subidas) `foto-unapierna.jpg` para la cara y la ropa y `foto-silla.jpg` para la silla, y un prompt en inglés que
  pide al mismo hombre, mismo fondo blanco, cuerpo entero con aire sobre la cabeza, la postura concreta y «lips closed».
  Las de pies y piernas, de perfil y con la mano en la silla (lección de los talones). Salen a 768×1366 (9:16);
  descarga con el botón de la tarjeta → **1K (tamaño original)** a `Descargas`, y se reducen a 425×762 (~24 KB) con
  PowerShell como las demás.
- **A la primera:** abducción (pierna recta al lado, tronco vertical, mano en la silla), extensión de rodilla (sentado al
  fondo, pierna horizontal con la punta arriba), caminar de lado (paso largo, rodillas algo flexionadas), caminar hacia
  atrás (perfil, mano en la silla) y caminar en ocho (dos sillas, gira mirando hacia donde va).
- **Repetidas una vez:** pasar el peso (la primera parecía quieto; la segunda pide «el tronco encima del pie derecho,
  cadera fuera» y se nota algo más: el gesto es sutil por naturaleza) y caminar sobre los talones (la primera apoyaba las
  puntas; la segunda pide «solo el talón en el suelo, la punta de la zapatilla al techo» y sale bien).
- Kling queda con 11 créditos sin tocar. Siguiente paso: los vídeos de estos siete con Flow (Veo Lite, 50 puntos/día).

### 2026-12-08

**49. Vídeos gratis con Google Flow: estiramiento de piernas y apoyo a una pierna**
Sin créditos de Kling, se vuelve a Flow con la cuenta gratuita (Veo 3.1 Lite, 9:16, 720p, 8 s, x1, misma foto como
fotograma de inicio y de fin, prompt que empieza por «Lips sealed, no dialogue…»). Hoy dio para 5 clips (50 puntos).
- **Subida de fotos sin ventana de Windows:** el botón «Subir archivo…» del selector de fotograma crea un
  `<input type=file>` y lo pulsa. Se sustituye por consola `HTMLInputElement.prototype.click` para que, si es de tipo
  archivo, se añada oculto a la página en vez de abrir el selector; luego la extensión le pasa las fotos (las rutas
  deben estar dentro de la carpeta de la sesión, por eso se suben desde el worktree). Acepta varias a la vez.
- **Aprobados:**
  - Estiramiento de piernas (`isquios`): entero. Se inclina y vuelve con la espalda recta, talón en el cajón, boca cerrada.
  - Apoyo a una pierna (`unapierna`): solo el tramo 4,6–7,9 s, a la pata coja con la misma rodilla arriba (antes cambia
    de pierna y hay un pie borroso hacia los 2 s).
- **Rechazados:** caminar de puntillas (pasitos en el sitio con los talones arriba: Carlos lo vio cómico, «parece
  Chiquito de la Calzada»; repetir caminando de perfil hacia delante, pasos normales y tranquilos), movilidad de hombros (cruza los brazos delante del pecho en vez de hacer círculos) y rotación de
  tronco (gira el cuerpo entero y se queda de espaldas). Hay que repetirlos con otro prompt.
- **Bucle con inicio:** `VIDEOS` admite ahora `ini` (segundos; lo usa `unapierna`), además de `fin`. `visual()` lo pone en `data-ini`; el
  oyente de `timeupdate` vuelve a `ini` al llegar a `fin` o si el vídeo está antes de `ini` (al reiniciar el bucle), y
  el de `play` salta a `ini` al empezar. Así se aprovecha un tramo central sin recodificar.
- A los clips se les quitó la pista de audio (vacía) con `quitar-audio.js`, como a los anteriores.
- Pendientes con Flow: puntillas, hombros y tronco (repetir), marcha en línea, caminar, escaleras, bici y los 7 ejercicios
  nuevos del punto 48 (estos necesitan antes su foto).

**48. Siete ejercicios nuevos: equilibrio (Otago) y fuerza de cadera y rodilla**
- **Equilibrio** (programa Otago de prevención de caídas): `atras` Caminar hacia atrás, `lado` Caminar de lado,
  `sobretalones` Caminar sobre los talones, `balanceo` Pasar el peso de un pie al otro y `ocho` Caminar en ocho.
- **Fuerza:** `abduccion` Abducción de cadera de pie y `extrodilla` Extensión de rodilla sentado.
- Cada uno con dosis, pasos, consejo, contraindicaciones (`contra`), músculos (`MUSCULOS_EJ`), series (`REPS_INFO`)
  y lo que hay que tener a mano (`NECESITA_EJ`; nuevo `objetos` para el ocho). `unidadMarca` cuenta «ochos» y «balanceos».
- **Sin foto todavía:** se ve el icono de su categoría hasta que se generen las fotos (hacen falta créditos de Kling).
- **Rutina Equilibrio y estabilidad:** entran «Caminar de lado» y «Caminar hacia atrás» en lugar de «Elevación de
  talones» y del segundo «Apoyo a una pierna». Sigue durando ~15 min.
- **Sustitutos preferidos** (`SUST_PREF`): con molestias de rodilla o cadera, Sentadillas, Zancadas y Sentadilla goblet
  pasan a «Extensión de rodilla sentado» antes de buscar por músculos en común.
- Pendientes para un segundo bloque: remo con mancuerna, plancha en encimera, flexión de rodilla de pie, estiramientos
  de pecho, flexores de cadera, cuádriceps, tobillos y manos, y pasos laterales.

**47. Calendario del mes**
- Nuevo bloque **«Tu mes»** en Progreso → Mi semana, tras la gráfica de 8 semanas (`pintarCalendario()`).
  Cuadrícula de lunes a domingo; los días con actividad (historial, actividades libres incluidas) llevan fondo suave y
  un punto por tipo (fuerza, cardio, equilibrio, flexibilidad), con leyenda. Hoy va recuadrado; los días futuros, atenuados.
- Flechas para cambiar de mes: hacia atrás hasta el mes de `inicioUso()`, hacia delante hasta el actual.
- Los días activos son botones con su descripción para lector de pantalla («7 de diciembre: fuerza y cardio»).
  Al tocarlos se ve debajo lo que se hizo: nº de ejercicios y sus tipos, y las actividades apuntadas con sus minutos.
- Resumen: «N días activos este mes» o, si no hay, un mensaje que explica que los días aparecerán ahí.
- Iconos nuevos: `i-chevron-left`, `i-chevron-right` (Lucide 0.468.0).

**46. Instalar la app**
- **Aviso en Inicio** para instalar la app si no está instalada, con 3 días distintos de actividad y sin otro aviso en
  pantalla (resumen, copia y test van antes). La X lo pospone 30 días; instalada ya no vuelve a salir.
- **Android/Chrome:** se guarda `beforeinstallprompt` y el botón «Instalar» abre la ventana del sistema (`instalarApp()`).
  `appinstalled` lo marca como instalada y avisa.
- **iPhone/iPad:** «Cómo instalarla» abre una ventana (`abrirPasosIOS()`) con 3 pasos ilustrados (Compartir →
  «Añadir a pantalla de inicio» → «Añadir»). Como en iOS la app instalada **no ve los datos de Safari**, si ya hay datos
  se pide antes guardar una copia y recuperarla dentro de la app instalada.
- **Perfil:** nuevo apartado «Instalar la app» (`pintarInstalar()`) con el estado: instalada, botón, pasos o, en otros
  navegadores, el menú del navegador. Se quita la nota de instalar que había en Copia de seguridad.
- **Manifiesto:** `id`, `scope`, `lang` y `dir`; icono nuevo `icono-192.png` (lo pide Chrome para instalar) e iconos
  «any» y «maskable» por separado. `sw.js` guarda también el icono de 192 y pasa a `VERSION` v2.
- Iconos nuevos en el sprite: `i-smartphone`, `i-share`, `i-square-plus` (Lucide 0.468.0).

**45. Bienvenida la primera vez y Progreso en pestañas**
- **Bienvenida** (`p-bienvenida`) solo para quien estrena la app (sin perfil, sin historial y sin `plenitud60_bienvenida`).
  Tres pasos con barra de progreso, «Atrás» y «Saltar»: qué es la app; molestias y material (mismas opciones que el perfil);
  y cuántos días a la semana (3, 4, 5 o 6) con vista previa de la semana. Al terminar guarda condiciones y material en el
  perfil y el plan (`PLANES_DIAS`); el de 6 días es el plan por defecto de siempre. Mientras dura se ocultan la barra
  inferior y el botón del perfil.
- El aviso «Completa tu perfil» y el punto del botón del perfil ya no salen si se ha elegido el material.
- **Progreso en pestañas** (patrón ARIA, con flechas, Inicio y Fin): «Mi semana» (objetivos, gráfica, actividad reciente),
  «Mi forma física» (test, marcas, peso) y «Grupo y logros». Arriba siguen las cifras y «Apuntar actividad».
  `go('progreso',pestaña)` abre una concreta: el test vuelve a «Mi forma física» y el fin de rutina a «Mi semana».
- Los chips de molestias y material del perfil indican si están marcados (`aria-pressed`).
- «Bienvenido» en Progreso pasa a «Te damos la bienvenida».

**44. Test de forma física**
- Nuevo apartado en Progreso, **«Test de forma física»**, con cuatro pruebas del *Senior Fitness Test* (Rikli y Jones, 2013):
  levantarse de la silla 30 s, flexión de brazo 30 s, levantarse-caminar-volver (2,4 m, cronómetro) y marcha en el sitio 2 min.
- Pantalla propia (`p-test`) guiada: intro con aviso de seguridad, edad y sexo opcionales (se guardan en el perfil),
  y una pantalla por prueba con material, pasos, cuenta atrás o cronómetro (pitidos, voz si está activada, avisos para
  lector de pantalla, pantalla siempre encendida), campo del resultado validado al salir y «Saltar esta prueba».
  Avisa «con cuidado» si el perfil tiene una condición que afecta a la prueba. Salir a medias pide confirmación.
- Resultados comparados con lo habitual a tu edad y sexo (percentiles 25–75, `TEST_REF`): «Margen para mejorar»,
  «En lo habitual» o «Por encima de lo habitual», con icono y texto. Muestra el cambio frente al test anterior.
- El test se guarda en `plenitud60_test` (entra en la copia de seguridad) y se apunta en el historial como 15 min de fuerza.
  Se puede borrar el último con confirmación. En Inicio aparece un aviso si han pasado más de 6 semanas (se pospone 7 días).
- Perfil: nuevos campos opcionales **Edad** y **Sexo**. `guardarPerfil()` ya no pierde claves que no estén en el formulario.
- Iconos nuevos: `i-gauge`, `i-timer`, `i-footprints` (Lucide 0.468.0).

**43. Nutrición: de vegetariana a dieta mediterránea**
- La sección pasa de una guía vegetariana a la **dieta mediterránea**, más fácil de seguir. Nueva introducción (aceite de oliva
  virgen extra, verdura, fruta, legumbres, pescado varias veces por semana, poca carne roja; resultados del estudio PREDIMED).
- **Guía práctica** reescrita (`NUTRI`, 8 apartados): proteína en cada comida, pescado y omega-3 (nuevo), aceite de oliva y
  frutos secos, calcio y vitamina D, vitamina B12, hidratación y fibra, lo que conviene limitar (nuevo) y consejos.
- Los vegetarianos no tienen modo aparte: notas breves (`.nota-veg`) en proteína, omega-3 y B12.
- **No se recomienda vino ni alcohol** aunque se asocie a esta dieta: la OMS dice que no hay cantidad segura.
- Nueva tabla **«¿Con qué frecuencia?»** (a diario / cada semana / de vez en cuando) y **«Un día mediterráneo equilibrado»**
  en lugar del día vegetariano. Las tablas usan `<th scope="row">` para los lectores de pantalla.
- Iconos nuevos en el sprite: `i-fish` y `i-ban` (Lucide 0.468.0). La calculadora de proteína (1,0–1,2 g/kg) no cambia.
- Fuentes indicadas al pie: AESAN (2022), OMS, estudio PREDIMED y guía ESPEN de nutrición en mayores.

**42. Pendientes desde el primer día, accesibilidad y resumen de la semana**
- **Fallo arreglado:** a quien estrenaba la app le salían como «pendientes» las rutinas de los días anteriores de esa
  semana. Ahora `pendientesSemana()` ignora los días anteriores a `inicioUso()` (`plenitud60_inicio`: fecha del primer
  registro o del primer uso).
- **Accesibilidad:** etiquetas asociadas (`for`/`id`) en altura, peso, hora del recordatorio, peso de hoy y campos del
  grupo; los chips de molestias y equipo son `role="group"` con su título. Altura (100–230 cm) y peso (30–250 kg) se
  validan al salir del campo con el error debajo (detecta «1,68» y pide centímetros); no se guarda con errores.
  Contraste AA: etiquetas Fuerza/Flexibilidad de los ejercicios y del historial usan `--*-ink`, y las letras del plan
  semanal van sobre `--bg` con borde. Los avisos flotantes (`toast`) se anuncian también por `#pAviso`.
- **Resumen de la semana** (`#resumenSemana`, de lunes a miércoles en Rutinas): días activos, ejercicios, minutos
  apuntados y los 4 objetivos OMS con icono y texto (no solo color), más un mensaje según la semana anterior. La X lo
  cierra hasta la semana siguiente (`plenitud60_resumen_visto`). No sale si se empezó a usar la app después de ese
  lunes. Mientras se ve, no se muestra a la vez el recordatorio de copia.

**41. Actividad fuera de la app, confirmaciones propias y limpieza**
- **Apuntar actividad** (botón en Progreso y enlace bajo el plan semanal en Rutinas): caminar, bici, nadar, bailar
  (cardio), jardín o tareas de fuerza (fuerza), yoga o pilates (flexibilidad), taichí (equilibrio) u otra (cardio), con
  minutos (5–300, validado al salir del campo) y hoy/ayer. Se guarda en `plenitud60_historial` como
  `{id:'libre-…', nombre, cat, fecha, libre:true, min}`, así cuenta para objetivos, días seguidos, gráfica y logros.
  **No cuenta para el ranking del grupo** (solo rutinas hechas en la app) **ni marca como hecho el día del plan**
  (`diaHecho` ignora `libre`). El objetivo de cardio muestra los minutos apuntados en la semana. En «Actividad
  reciente» cada una lleva «Quitar» con deshacer.
- **Confirmaciones propias** con `<dialog>` (`confirmar({titulo,texto,si,no,peligro})` → Promise; foco atrapado, Esc
  cancela; en acciones peligrosas el foco empieza en Cancelar). Sustituyen a `confirm()`/`alert()` en: borrar el
  historial (ahora además con **deshacer**), descartar la sesión sin terminar, salir del grupo y la rutina sin
  ejercicios disponibles (con botón «Revisar mi perfil»).
- **Limpieza:** fuera las figuras SVG antiguas (`_figuraVieja`, `figuraHumana`, `POSES`, `drawBody`, la constante
  `C`, la animación `.anim` y las propiedades `fig`/`anim` de los ejercicios): −25 KB. Si un ejercicio nuevo no
  tuviera foto, `visual()` muestra el icono de su categoría (`.sinfoto`).

**40. Reproductor accesible con lector de pantalla**
- Región viva `#pAviso` (oculta a la vista, fuera de `#player` porque este se repinta entero) con `avisar(txt)`.
  Anuncia: cada ejercicio («Calentamiento. Ejercicio 1 de 11: Marcha en el sitio. 2 minutos.»), el arranque
  («En marcha. Serie 1 de 2. 15 repeticiones.»), cada serie, el cambio de lado, «Quedan 10 segundos» (en ejercicios
  de 20 s o más), pausa y reanudación, el valor del contador de marca y el final de la sesión. Funciona aunque la
  voz de la app esté apagada. `paraOir()` convierte «2–3 series · 10–12 rep» en texto que se oye bien.
- Foco: al repintar, vuelve al mismo botón (Pausar ↔ Reanudar) o al principal; al terminar, a «¿Cómo te ha
  resultado?»; al cerrar, al botón que abrió el reproductor (o su equivalente si la pantalla se repintó).
- `#player` es `role="dialog" aria-modal="true"` y la ✕ se llama «Salir de la rutina».
- Se quita una `esIOS()` duplicada.

**39. Tipografía unificada**
- Los 29 tamaños de letra sueltos (de 10 a 64 px) pasan a 6 tokens en `:root`: `--fs-xs` 13 px (etiquetas,
  insignias, menú inferior, créditos), `--fs-sm` 14 px (datos secundarios y ayudas), `--fs-base` 16 px (texto,
  botones, pasos), `--fs-lg` 18 px (títulos de tarjeta), `--fs-xl` 22 px (títulos de pantalla) y `--fs-2xl` 30 px
  (cifras destacadas). Excepción: `--fs-timer` 64 px para el cronómetro. Ningún texto queda por debajo de 13 px.
- Los tamaños de iconos, emojis y glifos dentro de su caja usan `--icon-sm` 20, `--icon-md` 26 y `--icon-lg` 32 px.
- **No escribir `font-size` en px**: usar siempre uno de estos tokens.
- Reproductor: la foto encoge en pantallas bajas (`.pfig{min-height:120px}`) y el panel puede desplazarse, para que
  «Hecho», «Pausar» y «Saltar» siempre se vean. Los contadores de objetivos («0 / 3 días») no se parten en dos líneas.

**38. Copia de seguridad de los datos**
- Perfil → **Copia de seguridad**. «Guardar copia» crea `plenitud-copia-AAAA-MM-DD.json` con todas las claves
  `plenitud60_*` salvo las cachés (`plenitud60_ranking`, `plenitud60_sesion`) y las propias de la copia. En el móvil
  abre el menú de compartir (WhatsApp, correo, Drive, Archivos…); en el ordenador, o si no hay menú, se descarga.
  Pide además al navegador almacenamiento persistente.
- «Recuperar una copia»: al elegir el archivo se muestra antes qué trae (fecha, ejercicios y días, perfil, plan,
  niveles, marcas, peso, grupo) y cuántos datos hay ahora en el móvil. «Sustituir mis datos por esta copia» reemplaza
  las claves y recarga la página; se puede **deshacer** mientras no se cierre la app (lo anterior queda en
  `sessionStorage`). Errores claros si el archivo no es una copia o es de una versión más nueva (`version` > 1).
- **Recordatorio** en Rutinas (en el hueco del aviso de perfil): con 5 días de ejercicio o más y sin copia en los
  últimos 30 días. La X lo pospone un mes. En el iPhone sin instalar, una línea aconseja instalar la app para que
  Safari no borre los datos. Si hay grupo, se avisa de que la copia incluye la plaza y no hay que compartirla.

**37. Aspecto: iconos, modo oscuro y cabecera compacta**
- **Iconos SVG en vez de emojis.** Un único sprite `<svg id="iconos">` al principio del `<body>` con símbolos
  `i-NOMBRE` sacados de [Lucide](https://lucide.dev) (lucide-static 0.468.0, licencia ISC; el aviso va en un comentario
  junto al sprite). En JS se pintan con `ico("nombre")`. Rutinas, guía de nutrición, logros, mensajes de ánimo,
  reproductor, avisos y botones usan ya iconos. Solo quedan emojis en los avatares del grupo. Las medallas del ranking
  son círculos numerados oro / plata / bronce (`.rk-med.m1/m2/m3`).
- **Modo oscuro de verdad.** Todos los colores sueltos (unos 150) pasan a tokens en `:root`. El bloque oscuro se aplica
  con `prefers-color-scheme: dark` o a la fuerza con `html[data-tema="oscuro"]`. Reglas del sistema:
  `--brand` / `--on-brand` son las superficies de marca (cabecera, tarjeta «Hoy», ánimo, aviso sin conexión, toast) y
  siguen siendo verde oscuro con texto blanco en ambos modos; `--primary` / `--on-primary` son botones y enlaces (en
  oscuro, verde claro con texto oscuro). Las fotos mantienen fondo blanco (`--photo-bg`). El dibujo de músculos tiene
  versión oscura sobrescribiendo con selectores de atributo los rellenos de piel, hueso y tendón (`--mus-*`).
  Contrastes revisados (AA) en ambos modos.
- **Perfil → Apariencia:** Automático · Claro · Oscuro (`plenitud60_tema`; sin valor = automático). Un script en el
  `<head>` lo aplica antes de pintar para que no haya parpadeo.
- **Cabecera compacta** (unos 64 px, una sola línea). El saludo pasa al principio de la pantalla Rutinas, sin emoji.

**36. La app funciona sin cobertura**
- Nuevo `sw.js` (service worker). Al abrir la app con conexión guarda la app, iconos, `musculos.svg` y **todas las
  fotos** (las busca en el propio `index.html`, no hay lista que mantener). `index.html` se pide primero a la red
  (con 4 s de margen) para tener siempre la última versión; si no hay red, se usa la copia. Fotos y SVG se sirven de la
  copia y se actualizan por detrás. **Si se cambia `sw.js`, subir `VERSION`.**
- **Vídeos opcionales**: Perfil → «Usar sin conexión» → «Descargar vídeos (unos 50 MB)», con barra de progreso,
  cancelar, reintento si falla y «Borrar vídeos descargados» con confirmación. Se guardan en la caché
  `plenitud-videos` (no se borra al cambiar de versión) y el service worker los sirve por trozos (Range), como pide
  Safari. Si no están descargados y no hay red, se ve la foto del ejercicio (el `poster` del vídeo).
- **Aviso** fijo sobre la barra inferior cuando no hay conexión: «Sin conexión. Todo funciona, salvo el ranking del
  grupo…». Al volver la red se suben solos los días pendientes del grupo.
- Probado apagando el servidor: la app carga, el vídeo descargado se reproduce y el no descargado muestra la foto.

**35. Progresión: la dificultad se ajusta con «Fácil / Bien / Duro»**
- Al terminar una rutina se pregunta **«¿Cómo te ha resultado?»** (Fácil · Bien · Duro, opcional). Regla «2 por 2»
  (ACSM): dos «Fácil» seguidos con un ejercicio lo suben un nivel; un «Duro» lo baja; «Bien» lo deja igual.
  Se muestra qué cambiará la próxima vez (p. ej. «Sentadillas: 3 series · 10–12 → 12–14 repeticiones») con **Deshacer**.
- Niveles por ejercicio de -1 a 4 (0 = dosis base), guardados en `plenitud60_niveles` (`{id:{n,f}}`, `f` = «Fácil»
  seguidos). Cada nivel suma 2 repeticiones (desde el nivel 3, una serie más, como mucho 3) o segundos según
  `PROG_SEG` (equilibrio y granjero +10 s, marcha y escaleras +30 s, caminar y bici +60 s).
- Solo cambia la **parte principal** y nunca los estiramientos (categoría flexibilidad): calentamiento y vuelta a la
  calma se quedan igual. Funciones: `nivelDe`, `nivelPaso`, `dConNivel`, `repsPaso`, `seriesPaso`, `valorar`.
- El nivel se ve en la ficha de rutina, en la sesión (dosis, repeticiones, nº de series y el número propuesto para
  apuntar la marca) y en el detalle de cada ejercicio.
- Perfil → **Progresión**: interruptor «Ajustar la dificultad automáticamente» (`plenitud60_progresion`; apagado =
  dosis base, sin borrar niveles), lista de niveles actuales y «Volver al nivel inicial» con Deshacer.
- Las respuestas se guardan en `plenitud60_valoraciones` (fecha, rutina y respuesta; máx. 200).

**34. Ficha de rutina y tarjetas usables con teclado**
- Al tocar una rutina ya no arranca la sesión directamente: se abre su **ficha** (`fichaRutina(id)`, pantalla
  `#p-rutina`) con el tiempo total, los ejercicios de cada fase (calentamiento, parte principal y vuelta a la calma,
  con los minutos de cada una y la dosis de cada ejercicio), **qué necesitas** tener a mano y el botón fijo
  **«Empezar rutina»**. Si la rutina está adaptada a tu perfil lo dice, y si no queda ningún ejercicio disponible
  explica por qué y lleva al perfil.
- El material sale de `NECESITA_EJ` (silla, apoyo, pared, escaleras: cosas de casa) más `EQUIPO_EJ`
  (pesas, banda, bici, pesa rusa). Textos en `NECESITA_NOMBRE`.
- Tocar un ejercicio de la ficha abre su detalle; «Volver a la rutina» regresa al mismo punto de la ficha.
- En la tarjeta de «Hoy», «Empezar rutina de hoy» sigue arrancando directamente y se añade «Ver qué incluye».
- Accesibilidad: las tarjetas de rutina, de ejercicio y de los días del plan son ahora `<button>` (se usan con
  teclado y lector de pantalla), hay **foco visible** en toda la app (`:focus-visible`), el foco pasa al botón
  «Volver» al cambiar de pantalla y `scroll-padding` evita que la cabecera fija tape lo enfocado.
  Nuevos tokens `--nav-h` y `--header-h`.

**33. Músculos que se encienden con su forma, y rutinas con calentamiento y estiramientos**
- Mapa muscular: los círculos (que no quedaban centrados) se sustituyen por la lámina en SVG
  (`musculos.svg`), donde se encienden los músculos con su forma real. Se borra `musculos.png`.
  Incluye estado de carga (skeleton) y de error, y respeta `prefers-reduced-motion`.
- Rutinas: todas empiezan con **calentamiento** (~4 min: marcha subiendo el ritmo, círculos de
  hombros y rotación de tronco) y terminan con **vuelta a la calma** (~4 min: marcha suave,
  estiramiento de pantorrilla, isquios y cuello), siguiendo ACSM/NHS. «Empezar suave» usa
  versiones cortas; «Movilidad» ya es de estiramientos, así que solo lleva marcha para entrar
  en calor. Las duraciones de las tarjetas se recalculan solas (`rutMins`).
- En la sesión se ve la fase («Calentamiento · 1 de 3», «Parte principal», «Vuelta a la calma»),
  una nota con la intención de ese paso, y un botón **«Ya he calentado»** para saltar el
  calentamiento. La voz anuncia el inicio de cada fase. La fase se guarda al reanudar.
- La tarjeta de cada rutina indica «Con calentamiento y vuelta a la calma».

**32. Vídeo y foto nueva del estiramiento de pantorrilla en la pared**
- La foto anterior tenía el talón de atrás levantado, que es justo lo que este estiramiento debe evitar. Se sustituye
  `foto-pantorrilla.jpg` por una nueva generada con Kling Image 4.0 (mismo hombre, perfil, zancada algo más corta y los
  dos talones apoyados en el suelo). Editar la foto vieja no funcionaba: Kling conservaba el talón levantado.
- Vídeo con Kling 2.5 Turbo (1080p, 5 s, sin audio) con la foto nueva como fotograma inicial y final, generado desde
  Claude Code con el MCP oficial de Kling (plugin `kling-ai`) porque el botón Generate de la web dejó de funcionar.
  Se inclina hacia la pared, mantiene y vuelve. Revisado midiendo cada fotograma: el talón de atrás no se mueve del
  suelo, los pies no se desplazan, boca cerrada y bucle limpio.
- Se añade `pantorrilla:{src:'video-pantorrilla.mp4'}` a `VIDEOS`.
- Coste total: 62 créditos (un primer vídeo descartado por el talón, 6 fotos de prueba y el vídeo bueno).

### 2026-12-07

**31. Vídeo del estiramiento de cuello**
- Generado con Kling 2.5 Turbo (1080p, 5 s) con `foto-cuello.jpg` como fotograma inicial y final: inclina la cabeza con la
  mano, vuelve al centro (la mano descansa en el hombro) y repite hacia el mismo lado. Boca cerrada y sin audio.
  Solo se ve un lado: el montaje en espejo no sirve porque en el centro la mano queda en un hombro y saltaría al otro.
  Se añade `cuello:{src:'video-cuello.mp4'}` a `VIDEOS`.

**30. Vídeo del press de hombros**
- Generado con Kling 2.5 Turbo (1080p, 5 s) con `foto-press.jpg` como fotograma inicial y final: de pie, dos repeticiones
  (baja las mancuernas hasta la altura de las orejas, codos a 90°), mancuernas estables, boca cerrada y sin audio.
  Se añade `press:{src:'video-press.mp4'}` a `VIDEOS`.

**29. Vídeo del remo con banda**
- Generado con Kling 2.5 Turbo (1080p, 5 s, cuadrado como la foto) con `foto-remo.jpg` como fotograma inicial y final:
  remo sentado con la banda en los pies, banda estable, boca cerrada y sin audio. El recorrido de los brazos es corto;
  Carlos lo da por bueno. Se añade `remo:{src:'video-remo.mp4'}` a `VIDEOS`.

**28. Vídeo del curl de bíceps**
- Generado con Kling 2.5 Turbo (1080p, 5 s) con `foto-curl.jpg` como fotograma inicial y final: curl alterno con codos pegados,
  sin balanceo y boca cerrada. Sin pista de audio. Se añade `curl:{src:'video-curl.mp4'}` a `VIDEOS`.

**27. Vídeos sin pista de audio**
- El de la marcha salió con sonido (estaba activado «Sound Effects» en Kling). La app ya los reproduce con `muted`,
  pero se quita la pista de audio del archivo para que no suene en ningún sitio: marcha y los cuatro de Flow
  (sentadilla, zancada, puente, pared), que también traían pista de audio. Se hace sin recodificar la imagen, con un
  script de Node que borra la pista `soun` del MP4 y corrige los desplazamientos (scratchpad tools/quitar-audio.js).
- Para los siguientes vídeos de Kling: comprobar que «Sound Effects» está desactivado antes de generar.

**26. Marcha en el sitio: vídeo (Kling)**
- Se usa la foto que ya había (`foto-marcha.jpg`, de frente, rodilla arriba y brazo contrario adelantado) como
  fotograma de inicio y de fin. Kling 2.5 Turbo, 1080p, 5 s, 25 créditos. Salió a la primera.
- **Revisión:** alterna rodillas con el brazo contrario, no se desplaza ni salta, boca cerrada en todos los
  fotogramas. Bucle de 5 s sin recortar: `marcha:{src:'video-marcha.mp4'}` (3,9 MB).
- Saldo de Kling: 173 créditos.

**25. Elevación de talones: foto nueva y vídeo (Kling + bucle propio)**
- **Primer intento** con la foto que había (de tres cuartos, sin apoyo): en vez de ponerse de puntillas, el hombre
  **flotaba** con las zapatillas enteras en el aire. Descartado (25 créditos).
- **Foto nueva con Kling Image 4.0** (referencia: la foto anterior): **de perfil y con la mano en el respaldo de una
  silla**, como dicen los pasos de la ficha («con apoyo ligero en una silla»). De perfil se ve bien que la punta sigue
  en el suelo y sube el talón. Sustituye a `foto-talones.jpg` (430×762, 21 KB). 16 créditos.
- **Vídeo:** Kling 2.5 Turbo, 1080p, 5 s, la misma foto (variante con los pies apoyados) como inicio y fin. La
  primera repetición sale bien (puntas en el suelo, cuerpo recto, boca cerrada); en la segunda flexiona las rodillas.
  Se monta un **bucle solo con la primera repetición** (0,75–2,04 s, los dos fotogramas que más se parecen, fundido
  de 3) y a 0,55× con fotogramas intermedios fundidos para que no vaya acelerado: `video-talones.mp4`, 2,2 s,
  0,5 MB, `talones:{src:'video-talones.mp4'}`. Queda un contorno muy leve en la pantorrilla en la junta.
- Saldo de Kling: 198 créditos.

### 2026-12-06

**24. Halo con pesa rusa: foto y vídeo (Kling + montaje propio)**
- **Foto inicial con Kling Image 4.0:** de frente, pesa rusa boca abajo agarrada por los cuernos bajo la barbilla, con
  aire sobre la cabeza. 430×762 (25 KB): `foto-halo.jpg`.
- **Por qué ha costado tanto:** Kling no sabe hacer el círculo completo. Con la misma foto de inicio y fin la pesa
  apenas se movía; con solo la foto de inicio la pasaba por delante de la cara. Se probó en dos tramos con fotogramas
  distintos (A = pesa en la barbilla, B = pesa tras la nuca), pero Kling sube **siempre** la pesa por el lado derecho
  de la imagen, aunque el prompt pida el izquierdo (cuatro intentos de 25 créditos; uno salió con una foto equivocada
  porque las imágenes de Assets cambian de posición).
- **Solución (sin más créditos):** se usa el único medio círculo limpio (barbilla → lado derecho → tras la nuca) y la
  otra mitad es **ese mismo tramo en espejo y al revés** (tras la nuca → lado izquierdo → barbilla). Las juntas se
  eligen en los fotogramas más simétricos (0,75 s y 4,75 s) y se funden en 4 fotogramas. Montado en el navegador
  fotograma a fotograma (canvas + MediaRecorder, 720×1276, 24 fps, 7,75 s, 1,9 MB). Carlos eligió esta opción frente a
  unir los dos tramos reales (juntas perfectas pero con un rodeo de la pesa detrás de la cabeza).
- **Defecto conocido:** al volver a la barbilla se ven los brazos algo duplicados unos 0,2 s, y tras la nuca la cara
  un instante (muy leve).
- En la app: `halo:{src:'video-halo.mp4',vel:1.3}` (a velocidad normal tenía pausas largas en la barbilla y tras la
  nuca). Las herramientas del montaje (montaje.html, unir2.html) quedaron en el scratchpad, fuera del repo.
- Saldo de Kling: 264 créditos. Con esto quedan hechos los cuatro ejercicios con pesa rusa.

**23. Paseo del granjero: foto y vídeo (Kling)**
- **Foto inicial con Kling Image 4.0** (referencia: la foto del peso muerto): de perfil, a media zancada, erguido,
  pesa en una sola mano junto al muslo. Salió a la primera (4 imágenes, 16 créditos). 430×762 (26 KB):
  `foto-granjero.jpg`.
- **Vídeo:** Kling 2.5 Turbo, 1080p, 5 s, la imagen como inicio y fin. Como andar saca al hombre del encuadre,
  el prompt pide un **travelling lateral** («the camera moves sideways with him at exactly his walking speed»);
  con el fondo liso parece que camina en el sitio. Se lanzaron dos vídeos (el primero sin prompt por despiste):
  50 créditos.
- **Revisión:** pasos cortos y alternos sin piernas raras, la pesa quieta junto al muslo, hombros nivelados, boca
  cerrada en todos los fotogramas. El último fotograma casa con el primero, así que el bucle de 5 s va sin
  recortar: `granjero:{src:'video-granjero.mp4'}`. 4 MB. El fondo es blanco con una textura muy suave.
- Saldo de Kling: 406 créditos.

**22. Peso muerto con pesa rusa: foto y vídeo (Kling)**
- **Foto inicial con Kling Image 4.0** usando la foto de la goblet como referencia. La primera tanda (de frente)
  salió encorvada, a medio camino entre de pie y la bisagra; se repitió pidiendo **perfil completo**, de pie y
  erguido, con espacio sobre la cabeza y bajo los pies. Se eligió una de esa segunda tanda (pesa delante de los
  muslos, fondo limpio). Dos tandas de 4 imágenes: 32 créditos. Reducida a 430×762 (22 KB): `foto-pesomuerto.jpg`.
- **Vídeo:** Kling 2.5 Turbo, 1080p, **5 s** (25 créditos), la imagen como inicio y fin, prompt de bisagra de
  cadera con espalda recta y «natural, steady exercise pace». Generado por Carlos en incógnito.
- **Revisión:** de perfil la técnica se ve bien (cadera atrás, espalda recta, rodillas poco flexionadas), boca
  cerrada, baja en ~1 s y sube en ~1 s. La pesa llega a media espinilla, no al suelo (versión «rumana»); Carlos
  lo aprueba así. El último fotograma (5 s) no casa del todo con el primero, así que el bucle se corta a los
  3,0 s, donde la imagen es la más parecida a la inicial: `pesomuerto:{src:'video-pesomuerto.mp4',fin:3}`.
  4,8 MB (fichero original de la tarjeta, sin logo).
- Saldo de Kling: 472 créditos.

**21. Primer ejercicio con pesa rusa: foto y vídeo de la sentadilla goblet (Kling)**
Ningún ejercicio de kettlebell (goblet, peso muerto, granjero, halo) tenía foto. Se empezó por la sentadilla goblet.
- **Foto inicial generada con Kling Image 4.0** (modo Image Generation, 2K, 4 imágenes = 16 créditos) usando
  `foto-sentadilla.jpg` como referencia (botón «+» → Upload) y un prompt que pide el mismo hombre, ropa, postura,
  encuadre y fondo, cambiando solo las manos juntas por una pesa rusa pequeña sujeta por los cuernos del asa
  contra el pecho. Las 4 salieron bien; se eligió la más fiel (mismas gafas de pasta, boca cerrada, pesa pegada
  al pecho). Reducida a 430×762 (28 KB) como `foto-goblet.jpg` y añadida a `FOTOS`.
- **Generar imágenes sí funciona desde la pestaña de la extensión de Claude**; generar vídeos no (Carlos lo pulsa
  en incógnito, como con la silla).
- **Vídeo:** Kling 2.5 Turbo, la imagen como primer y último fotograma (Asset → Creative Assets), 1080p.
  Prompt «Silent exercise demonstration, lips sealed…» con «natural, steady exercise pace». Se generaron dos
  clips de 10 s (50 créditos cada uno): el primero salió sin prompt por despiste; se usa el segundo.
- **Revisión fotograma a fotograma (26 fotogramas, cada 0,4 s):** boca cerrada todo el rato, la pesa no se
  separa del pecho, dos repeticiones completas (sube en <1 s, baja en ~1,5 s), ritmo natural (no hace falta
  `vel`) y acaba en la postura de partida, así que el bucle de 10 s casa. Sin marca de agua visible.
  **Pega:** de pie se corta un poco la coronilla por arriba (la imagen inicial va justa de aire). Carlos lo aprueba.
- Integrado como `video-goblet.mp4` (`goblet:{src:'video-goblet.mp4'}` en `VIDEOS`). Pesa **11 MB**: es el
  fichero original del clip (la descarga «Remove Watermark» del menú no arrancaba desde la pestaña de Claude) y
  no hay ffmpeg para recomprimir.
- Saldo de Kling tras esto: 529 créditos.
- Para los siguientes ejercicios de pesa rusa: pedir en la imagen inicial «more empty space above the head» y
  comprobar en el selector de ajustes que el vídeo es de **5 s** (25 créditos).

**20. Kling: plan Standard contratado y vídeo de la silla integrado**
Como Veo Lite hace hablar al hombre en la silla y Flow solo da 5 clips al día, Carlos contrató **Kling Standard**
(8,13 € el primer mes, 660 créditos; se renueva a ~8,80 $/mes salvo que se cancele en perfil → Suscripción).
- La cuenta gratuita no sirve: trae 10 créditos y un clip de Kling 2.5 Turbo cuesta unos 15 (720p, 5 s) o 25
  (1080p o con fotograma final). El botón Generate no avisa: simplemente no hace nada.
- **Generate tampoco funcionaba con el plan pagado en el Chrome de Carlos**, ni desde la pestaña de la extensión
  de Claude ni desde una pestaña normal: sin error ni petición al servidor. **En ventana de incógnito sí
  funciona**, así que alguna extensión de su Chrome bloquea el sistema antibots de Kling. Método: Claude prepara
  y revisa; Carlos pulsa Generate en incógnito.
- Modelo **Kling 2.5 Turbo** (sin audio nativo), misma foto de inicio y fin (obliga a 1080p), efectos de sonido
  desactivados. Los fotogramas se cargan desde el botón «First Frame» → «Asset» → pestaña Uploads, marcando dos
  copias de la foto; la subida directa desde la extensión se queda colgada.
- **Primer clip de la silla (10 s, 1080p, 50 créditos): boca cerrada en los 26 fotogramas revisados**, que era el
  problema de Flow. Se sienta hacia los 3 s y se levanta hacia los 6 s, movimiento natural y acaba en la postura
  de partida. No cruza los brazos sobre el pecho (sigue la foto, con los brazos sueltos); **Carlos lo da por
  bueno: el ejercicio se hace así**. Saldo tras la prueba: 645 créditos.
- **Integrado** como `video-silla.mp4` (versión descargada con «Remove Watermark», opción del menú Download del
  plan de pago; la primera descarga llevaba el logo de Kling abajo a la derecha). 1176×1760, 5,6 MB: bastante más
  que los clips de Flow (1,2–1,7 MB), porque es 1080p y no hay ffmpeg para recomprimir.
- **Iba a cámara lenta** (una repetición estirada a unos 7 s y vuelta lenta a la postura inicial hasta los 10 s;
  el prompt decía «slowly» dos veces). No se recorta, porque al final vuelve justo a la postura del principio y el
  bucle casa. En su lugar `VIDEOS` admite `vel` (velocidad): la silla va a `vel:1.5`, un bucle de 6,7 s a ritmo
  normal. Se aplica con un oyente de `play` en captura que fija `playbackRate` desde `data-vel`.
- Ficha «Levantarse sin manos»: el paso 2 pasa de «Cruza los brazos sobre el pecho» a «Deja los brazos relajados
  a los lados», para que coincida con el vídeo.
- Comprobado en local: la ficha reproduce `video-silla.mp4` a 1,5x y sin marca de agua.
- Para los siguientes clips: 5 s (25 créditos) y «natural, steady pace» en vez de «slowly».

**19. Vídeos con Flow: tercera tanda (sentadilla, silla y pared) y cambio de modelos**
Se repitieron los tres clips rechazados el 05-12 con el prompt reforzado (empieza por «Lips sealed, no dialogue,
no speech, silent exercise demonstration», prohibiciones en frases y acción continua: dos repeticiones en 8 s) y
con **la misma foto como fotograma de inicio y de fin** en el modo Fotogramas, para que el clip acabe en la
postura de partida. Veo 3.1 Lite, x1, vídeos silenciosos. Resultado:
- **Sentadillas: aprobada** (`video-sentadilla.mp4`, sustituye a la del 04-12 que hablaba). Boca cerrada en los
  20 fotogramas revisados, manos juntas todo el rato, dos repeticiones y termina en la misma sentadilla que empieza.
- **Flexiones en pared: aprobada con bucle recortado** (`video-pared.mp4`, `fin:4`). Boca cerrada (cara de
  perfil). Hace cuatro repeticiones en 8 s y acaba con los codos doblados, pero a los 4,0 s tiene los brazos
  rectos igual que en el fotograma 0, así que el bucle de 4 s muestra dos repeticiones limpias. Ritmo de 2 s por
  repetición: algo vivo; si se quiere más lento habrá que regenerar.
- **Levantarse sin manos: rechazada cuatro veces** (dos tandas de prompts más dos intentos extra con los 20 puntos
  sobrantes: «labios apretados, respira por la nariz» y «mirada baja al suelo, nunca a la cámara»). En las cuatro
  el hombre habla en casi todos los fotogramas, y en dos empieza con los brazos sueltos o se apoya al final. Es
  el único clip con la cara de frente y cerca; Veo Lite no respeta ahí la boca cerrada digan lo que digan los prompts.
- Flow ofreció **20 puntos extra** por «racha de 3 días» (aviso emergente con «Solicitar puntos extra», sujeto a
  términos). No se aceptó: es decisión de Carlos.
- **Cambio de modelos en Flow:** Veo 3.1 Fast, Veo 3.1 Quality y Omni 1.1 Flash desaparecen el 7 de diciembre.
  Quedan **Veo 3.1 Lite (10 puntos)** y el nuevo **Omni 1.2 Flash (24 puntos a 720p, también 360p, duración
  ajustable hasta 8 s)**. Con los 50 puntos gratis diarios: 5 clips Lite o 2 Omni.
- **Siguiente paso para la silla:** probar Omni 1.2 Flash (24 puntos) con el mismo prompt y la misma foto de
  inicio y fin; si tampoco cierra la boca, valorar una foto nueva con la cara menos de frente (3/4 o perfil, como
  en la pared), que es lo que ha funcionado en los cuatro clips aprobados.
- Revisión: a la página de fotogramas se le añadió por consola un mosaico de caras que localiza la cabeza en
  cada fotograma (primera fila con píxeles oscuros) y recorta a su alrededor, para ver la boca también cuando el
  hombre está agachado. Script guardado en el scratchpad (`caras.js`); conviene integrarlo en `revisar.html`.
- Comprobado en local: la ficha «Flexiones en pared» reproduce `video-pared.mp4` con `data-fin="4"`, llega a
  4,2 s y vuelve a 0. Los clips rechazados quedan solo en Descargas.

### 2026-12-05

**18. Vídeos con Flow: segunda tanda (5 clips) y bucle recortado**
Se repitieron los cinco clips con los prompts corregidos del punto 17 (y «vídeos silenciosos» activado). Las
fotos siguen subidas en el proyecto de Flow, así que ya no hay que volver a subirlas: se eligen en el selector
del fotograma «Inicio». Los cinco entraron en cola a la vez sin problema (unos 2 min cada uno).
- **Zancadas: aprobada** (`video-zancada.mp4`). Boca cerrada en todos los fotogramas. Sube, junta los pies,
  pausa y vuelve a la zancada en los primeros 4 s; los 3,6 s finales se queda quieto. Por eso el bucle se
  recorta (ver abajo) y en la app se ve solo la repetición.
- **Puente de glúteos: aprobada** (`video-puente.mp4`). Cabeza, hombros y brazos quietos en el suelo y solo
  sube la cadera. Hace unas 3 repeticiones en 8 s, algo más rápido que «una lenta»; la postura es correcta.
  La foto de partida ya está con la cadera arriba, así que el prompt se adaptó para empezar bajando y acabar
  arriba.
- **Sentadillas: rechazada** otra vez. Habla (boca abierta a 0,4 s y 3,3 s) y entre 2,9 y 3,9 s suelta las
  manos. Se mantiene de momento el clip del 4-12 que ya estaba en la app.
- **Levantarse sin manos: rechazada.** El movimiento ya es bueno (se sienta del todo con los brazos cruzados y
  se levanta sin apoyarse), pero habla (0,5 s, 5,3 s y 7,3 s).
- **Flexiones en pared: rechazada.** Ya no se desdibuja y el cuerpo va recto, pero habla (6,1 s), hace dos
  repeticiones y media y acaba con el pecho en la pared, con salto al reiniciar el bucle.
- **Conclusión sobre la boca:** pedir «mouth stays closed, he does not talk» y activar los vídeos silenciosos
  **no basta** (3 de 5 siguen hablando). Para la siguiente tanda probar, además: «lips sealed, no dialogue, no
  speech, silent exercise demonstration» al principio del prompt, y valorar un modelo distinto a Veo 3.1 Lite
  si sigue fallando. La zancada y el puente salieron bien quizá porque la cara está de perfil o lejos.
- **Bucle recortado en la app:** `VIDEOS` pasa a ser `id → {src, fin}`. Si un clip tiene `fin` (segundos),
  `visual()` lo pone en `data-fin` del `<video>` y un oyente global de `timeupdate` (en fase de captura,
  porque ese evento no burbujea) devuelve el vídeo al segundo 0 al llegar ahí. Así se aprovecha un clip cuyo
  final es estático sin recodificarlo (no hay ffmpeg en el equipo). `timeupdate` salta cada ~0,25 s, así que
  el corte puede pasarse hasta ese tiempo; para la zancada da igual porque ahí está quieto.
- **Método de revisión mejorado:** la página temporal de fotogramas ahora recorta la cara más grande (60 % del
  ancho, 34 % de la altura, desde arriba) para poder ver la boca; con el recorte pequeño no se distinguía. Los
  fotogramas de la tira no avanzan si la pestaña está en segundo plano: revisar los clips de uno en uno.
- Los clips rechazados siguen solo en Descargas (no se guardan en el repositorio).

### 2026-12-04

**15. Ejercicios con pesa rusa (kettlebell)**
Cuatro ejercicios nuevos de fuerza, pensados para una sola pesa ligera (4–8 kg para empezar, 8 kg como
compra más versátil). Se dejó fuera el *swing* a propósito: es técnico y carga la zona lumbar.
- **Sentadilla goblet** (`goblet`): pesa pegada al pecho. 3 series · 10 rep. Contra: rodilla, cadera.
- **Peso muerto con pesa rusa** (`pesomuerto`): levantarla del suelo con la espalda recta. 3 series · 10 rep.
  Contra: espalda, osteoporosis.
- **Paseo del granjero** (`granjero`): caminar con la pesa en una mano. Es de **tiempo** (30 s por mano, en
  `EJ_TIEMPO` y `LADOS`), así que su marca personal son segundos de aguante. Contra: mareos/inestabilidad
  (carga asimétrica caminando).
- **Halo** (`halo`): rodear la cabeza con la pesa. 2 series · 8 círculos por lado. Contra: hombro.
- **Equipo nuevo** en el perfil: «Pesa rusa (kettlebell)» (clave `kettlebell` en `EQUIPOS`, `EQUIPO_NOMBRE` y
  `EQUIPO_EJ`). Quien no lo marque no ve estos ejercicios y las rutinas los sustituyen, igual que con la bici
  o la banda. Los perfiles ya guardados que configuraron el equipo antes de este cambio **no** tienen la pesa
  marcada: hay que marcarla en Perfil.
- **Rutina nueva** «Fuerza con pesa rusa» (`kettlebell`, 🏋️): marcha, goblet, peso muerto, halo, paseo del
  granjero, puente, talones y estiramiento de piernas (~8 min). No está en el plan semanal por defecto.
- Sin foto por ahora: usan la **figura de palo** (`POSES`) con la pesa dibujada en gris oscuro. Cuando haya
  fotos (`foto-goblet.jpg`, etc.) basta añadirlas al objeto `FOTOS`.
- Mapa muscular (`MUSCULOS_EJ`): goblet → cuádriceps, glúteos, abdomen, antebrazos; peso muerto → glúteos,
  isquiotibiales, lumbares, antebrazos; granjero → antebrazos, trapecio, oblicuos, abdomen; halo → hombros,
  trapecio, tríceps, abdomen.

**16. Figura plana animada: probada y descartada**
Se probó una persona de perfil dibujada en SVG con articulaciones animadas por CSS (sentadilla
goblet bajando y subiendo). Se descartó porque, aunque se mueve, **no permite apreciar la postura
correcta** del ejercicio, que es lo fundamental de la app. Conclusión: los ejercicios necesitan
**fotos reales o fotorrealistas** (propias o generadas), no pictogramas. Solo queda de aquella prueba
que la flotación `.anim` de las figuras de palo respeta `prefers-reduced-motion`.

**17. Vídeos en bucle generados con Google Flow (imagen a vídeo)**
Primera prueba hecha con la sentadilla: a partir de `foto-sentadilla.jpg` se generó un clip de 8 s en
el que el mismo hombre sube y vuelve a bajar. Resultado realista y con buena técnica; es la vía elegida
para que los ejercicios **se vean en movimiento** sin depender de un dibujo.
- **Cómo se hace (cuenta de Google gratuita, sin pagar):** [flow.google.com](https://flow.google.com) →
  Nuevo proyecto → ajustes del cuadro de petición: **Vídeo**, modo **Fotogramas**, formato **9:16**,
  modelo **Veo 3.1 Lite**, **x1** (10 puntos; el x2 por defecto gasta 20). Subir la foto del
  ejercicio como fotograma **Inicio**, pegar el prompt y generar (1–2 min). Descargar: ⋮ → Descargar
  contenido multimedia → **720p, tamaño original**. Guardar en la carpeta de la app como
  `video-<id>.mp4` y añadirlo al objeto `VIDEOS` de `index.html`.
- **Límites:** 50 puntos al día sin suscripción (5 clips de Veo 3.1 Lite), no se acumulan; de 14:00 a
  17:00 UTC (15–18 h en España) pueden bloquear el vídeo a cuentas gratuitas. Las fotos actuales son
  424×760 (9:16), por eso el formato vertical. La subida de la foto hay que hacerla desde un navegador
  normal (el panel integrado de Claude no puede subir ficheros ni guardar descargas).
- **Prompt plantilla (en inglés, que es lo que recomienda Google).** Cambiar solo lo que va entre
  corchetes; la foto de partida fija personaje, ropa y fondo:
  > The same man from the photo, same clothes, same plain white background. Starting from the position
  > shown, he [describe the movement: e.g. slowly stands up straight by pushing through his heels,
  > keeping his back straight, chest up and knees aligned over his feet, hands clasped in front of his
  > chest; then he slowly lowers back into the same squat, hips moving back as if sitting on a chair,
  > knees not going past his toes]. Calm, controlled, realistic movement at a slow exercise pace. His
  > mouth stays closed, calm neutral face, he does not talk or speak. Fixed camera, same framing as the
  > photo, no camera movement, no zoom, no text, no sound effects.
- **Lista de comprobación de postura antes de aceptar un clip:** espalda recta y pecho arriba; rodillas
  alineadas con los pies y sin pasar la punta; pies quietos en el suelo; manos donde dice el ejercicio;
  recorrido completo (arriba y abajo) y ritmo lento; sin "saltos" ni dedos o articulaciones raras;
  **boca cerrada** (Veo tiende a hacer que el personaje hable; revisar con recorte de la cara, un
  fotograma cada 0,4 s). Mirar un fotograma cada 0,5 s como mínimo: con uno por segundo se pasan
  fallos.
- **En la app:** objeto `VIDEOS` (id → fichero) y `visual()`: en la ficha y en el reproductor se
  muestra `<video>` en bucle, silenciado, con la foto como `poster`; en las tarjetas de la lista se
  sigue usando la foto (no cargar varios vídeos a la vez). Con `prefers-reduced-motion` se muestra la
  foto. Peso real: 1,0–1,6 MB por clip de 720p y 8 s (H.264), aceptable sin comprimir.
- **Subida de fotos y descarga sin pasar por la mano:** con la extensión «Claude in Chrome» Claude
  puede subir las fotos al proyecto de Flow (menú + → Subir) y descargar los clips a `Descargas`; el
  panel integrado de Claude no puede. En el cuadro de petición hay que **desactivar el «Agente de
  Flow»** (interruptor junto a la flecha) para ver los ajustes clásicos (Imagen/Vídeo, Fotogramas…).
- **Ajuste obligatorio: «Proporcionar vídeos silenciosos»** (⚙ Ajustes de vista, arriba a la
  derecha). Sin él, Veo 3.1 Lite falla a menudo con «No se ha podido generar el audio» (se reembolsan
  los puntos, pero el reembolso tarda y mientras tanto la cuenta aparece sin saldo).
- **Resultados del 4-12-2026 (5 clips, 50 puntos):**
  - Sentadillas: integrada (`video-sentadilla.mp4`), pero Carlos detectó que **mueve la boca como si
    hablara** durante el ejercicio. Se generó antes de activar los vídeos silenciosos y sin pedir
    «boca cerrada» en el prompt. Repetir con el prompt plantilla actualizado.
  - Zancadas: se integró y se publicó, pero Carlos la rechazó al verla en la web y se retiró. En la
    tira de fotogramas se ve por qué: no junta los pies al subir (se queda en «tijera»), vuelve a
    bajar y luego pasa más de 4 s casi quieto en la zancada, así que el bucle parece un bote y una
    foto. Próximo prompt: «one slow repetition: he stands fully upright and brings both feet
    together, pauses, then steps forward with the same leg into the lunge; continuous smooth
    movement for the whole 8 seconds, no static holds».
  - Levantarse sin manos: rechazada. No llega a sentarse en la silla y apoya las manos en los
    muslos. Próximo prompt: «sits all the way down on the chair, arms crossed over his chest the
    whole time, then stands up without touching the chair or his legs».
  - Puente de glúteos: rechazada. A mitad de clip levanta cabeza y hombros y acaba en «mesa
    invertida». Próximo prompt: «head, shoulders and arms stay flat on the floor the whole time; only
    the hips move up and down».
  - Flexiones en pared: rechazada. Los dos últimos segundos se desdibujan (fantasma del cuerpo).
    Próximo prompt: pedir una sola repetición lenta y «ends in the exact starting position».
  - Los clips rechazados no se guardan en el repositorio (quedan en Descargas).
- **Método de revisión:** una página temporal servida desde la carpeta de la app que reproduce el
  clip y vuelca 9 fotogramas (0–8 s) en lienzos con `requestVideoFrameCallback`; buscar con
  `currentTime` no sirve porque el fotograma no se actualiza en el lienzo.


### 2026-08-09

**1. Pantalla de explicación antes de cada ejercicio**
Antes de empezar cualquier ejercicio (tanto en una rutina como al practicar uno suelto)
aparece una pantalla que lo explica: dibujo, categoría, dosis (🎯) y los pasos
numerados, con un botón grande **▶ Empezar**. Es a tu ritmo (no corre ningún contador
mientras lees) y sustituye al antiguo descanso automático entre ejercicios.
- Código: funciones `pRenderIntro()`, `pStart()`, `irAPaso()` en el reproductor.

**2. El contador de tiempo solo aparece en los ejercicios de tiempo**
- Ejercicios **de tiempo** (caminar, marcha, escaleras, bici, apoyo a una pierna y los
  estiramientos de cuello/piernas/pantorrilla): al empezar sale la **cuenta atrás** con
  botón de Pausar.
- Ejercicios **de repeticiones** (sentadillas, flexiones, curl, etc.): **no** hay
  contador de tiempo.
- La clasificación está en el conjunto `EJ_TIEMPO`. Para cambiar si un ejercicio es de
  tiempo o de repeticiones, se añade o se quita su id de ese conjunto (una sola línea).

**3. Contador de series en los ejercicios de repeticiones**
En los ejercicios de repeticiones con más de una serie, la pantalla muestra las
repeticiones por serie (p. ej. «10–12 repeticiones»), **«Serie X de Y»** y unos puntos
que se van rellenando. Se pulsa **«Serie hecha ✓»** al acabar cada serie; en la última
el botón pasa a **«Terminar ejercicio ✓»** y avanza al siguiente ejercicio.
- Las series y repeticiones de cada ejercicio están en `REPS_INFO`. Para ajustar cuántas
  series tiene un ejercicio, se cambia su número ahí.
- Los ejercicios con una sola serie (p. ej. movilidad de hombros) siguen mostrando
  solo el botón «Hecho ✓», sin contador de series.
- Código: `REPS_INFO`, `seriesDe()`, `repsDe()`, `serieHecha()`, `pRenderRun()`.

**4. Recuperar rutinas pendientes en otro día**
Si algún día de esta semana no se hizo su rutina, en la pantalla de **Rutinas** aparece
un aviso **«⏰ Rutinas pendientes de esta semana»** con cada rutina que quedó suelta y un
botón **«Hacer ahora»** para hacerla ese mismo día. Al hacerla, deja de aparecer como
pendiente. El aviso se reinicia cada semana (lunes).
- Los días recuperados se guardan por semana en `localStorage`
  (`plenitud60_recuperados`).
- Código: `pendientesSemana()`, `hacerPendiente()`, `getRecuperados()` /
  `marcarRecuperado()` / `estaRecuperado()`, y el bloque `#pendientesCard` en
  `pintarRutinas()`.
- Nota: además, siempre se puede lanzar cualquier rutina cualquier día desde
  «Todas las rutinas», y cambiar la rutina de un día tocándolo en el plan semanal.

**5. La pantalla no se apaga durante los ejercicios (Wake Lock)**
Mientras el reproductor está abierto (haciendo una rutina o un ejercicio), la app pide un
bloqueo de pantalla para que el móvil **no se apague solo** sin tener que tocarlo. Se
suelta al cerrar el reproductor, para no gastar batería el resto del tiempo. Si el móvil
se bloquea y se vuelve a abrir, el bloqueo se recupera automáticamente.
- Usa la Screen Wake Lock API (`navigator.wakeLock`). Soportada en Safari de iPhone
  (iOS 16.4+) y en Android. Requiere HTTPS (Netlify lo cumple).
- Código: `wakeLock`, `pedirWakeLock()`, `soltarWakeLock()`, el listener de
  `visibilitychange`, y las llamadas en `arrancarPlayer()` / `pClose()`.

**6. Ejercicios de tiempo por los dos lados**
Los ejercicios de tiempo que se hacen «por pierna» o «por lado» (apoyo a una pierna,
estiramiento de piernas, de pantorrilla y de cuello) ahora **cronometran cada lado**: el
contador corre para «Pierna derecha», y al terminar pasa a «Pierna izquierda» antes de
avanzar al siguiente ejercicio. Antes solo daba tiempo para un lado.
- Qué ejercicios tienen dos lados se define en el objeto `LADOS`.
- Código: `ladosDe()`, `avanzarTiempo()`, y la rama de tiempo de `pRenderRun()`.

**7. Botón «Anterior» en el reproductor**
Durante una rutina se puede **volver al ejercicio anterior** (por si te lo saltaste o
quieres repetirlo). Aparece a partir del segundo ejercicio.
- Código: `pAnterior()` y el botón en `pRenderIntro()` / `pRenderRun()`.

**8. Reanudar la sesión si se cierra la app**
Mientras haces una rutina, la app **guarda continuamente** dónde estás (ejercicio, fase,
contador, lado, serie, ejercicios ya hechos). Si la app se cierra por cualquier motivo
(se bloquea el móvil, se cierra Safari, un aviso…), al volver a abrirla aparece en la
pantalla de Rutinas un aviso **«▶ Sesión sin terminar»** con botones **Reanudar** y
**Descartar**. Reanudar reabre el reproductor justo donde se quedó.
- La sesión se guarda en `localStorage` (`plenitud60_sesion`). Se borra al **completar**
  la rutina o al **cerrarla a propósito** con la ✕ (así el aviso solo aparece tras cierres
  inesperados).
- Código: `guardarSesion()`, `cargarSesion()`, `borrarSesion()`, `reanudarSesion()`,
  `descartarSesion()`, y el bloque `#reanudarCard` en `pintarRutinas()`.

**9. Equipo disponible en el perfil**
En el perfil, además de altura/peso/condiciones, se elige **con qué equipo se cuenta**
(pesas o botellas de agua, banda elástica, bicicleta). Las rutinas **dejan fuera los
ejercicios que necesiten algo que no se tiene** (igual que con las condiciones médicas), y
en el catálogo/detalle se avisa con «🧰 Necesitas: …».
- Cada ejercicio pide su equipo (`EQUIPO_EJ`): el **remo** necesita **banda elástica**; el
  **curl** y el **press**, pesas o botellas de agua; la **bici**, bicicleta. Si marcas que
  no tienes banda, el remo desaparece de las rutinas (comportamiento predecible).
- En el perfil, los equipos que tienes se marcan en verde con un **✓**; lo que dejes sin
  marcar se quita de las rutinas.
- Al **guardar el perfil**, todas las vistas dependientes se refrescan al momento
  (catálogo, rutinas, nutrición y el detalle abierto): el cambio se nota sin reabrir la app.
- **Sustitución automática:** cuando un ejercicio se cae (por equipo o por una condición),
  la rutina **no se queda coja**: se sustituye por otro de la **misma categoría** y que
  comparta el máximo de músculos, si hay alguno disponible que no esté ya en la rutina. En
  la pantalla de explicación se avisa con «🔄 Sustituye a …». Solo se deja el hueco si no
  hay ningún ejercicio alternativo posible. Código: `buscarSustituto()` en `construirPasos()`.
- Si el perfil **aún no** tiene el equipo configurado, se asume que se tiene todo (para no
  vaciar las rutinas). En la pantalla de perfil, por eso, los equipos salen marcados por
  defecto: basta con **desmarcar** lo que no se tenga.
- Código: `EQUIPOS`, `EQUIPO_EJ`, `EQUIPO_NOMBRE`, `faltaEquipo()`, `noDisponible()`
  (combina condiciones + equipo), y el bloque de equipo en el perfil.

**10. Progreso motivador (pestaña Progreso)**
Para animar a seguir cada semana, la pestaña Progreso ahora muestra, además de las
estadísticas y los objetivos OMS:
- Una **cabecera con un mensaje de ánimo** que cambia según los días que llevas esta
  semana y tu racha.
- Una **gráfica de las últimas 8 semanas** (días que te moviste cada semana, la actual
  destacada) para ver la evolución.
- **Logros / medallas** desbloqueables (primera sesión, rachas, 10/25/50 días, «semana
  redonda» con los 4 pilares).
- Código: `pintarMotiva()`, `pintarGrafica()`, `pintarLogros()`, `LOGROS`, y auxiliares
  `lunesDe()`, `diasActivosEntre()`, `mejorRacha()`, `semanaCompleta()`.

**11. Guardar las sesiones en la app Salud del iPhone (vía Atajos)**
Al terminar una rutina, en un iPhone aparece el botón **«❤️ Guardar en Salud»**. Como la
app Salud (HealthKit) no es accesible desde una web, se usa un **puente con la app Atajos**:
el botón abre un atajo llamado **`Plenitud Salud`** (que el usuario crea una vez) y le pasa
los datos de la sesión (tipo de rutina, minutos y calorías estimadas) en JSON. El atajo
registra esa actividad en Salud (energía activa, que además suma al anillo de Movimiento).
- Las calorías son una **estimación**: `minutos × peso × 0,06` (el peso, del perfil; 70 kg
  por defecto). Los minutos son la duración prevista de la rutina.
- El botón solo se muestra en iPhone/iPad (`esIOS()`); en otros dispositivos no aparece.
- Código: `esIOS()`, `urlSalud()` y el botón en `pFinish()`.
- **Cómo crear el atajo `Plenitud Salud`** (una sola vez, en el iPhone):
  1. App **Atajos** → **+** → ponle de nombre exactamente **Plenitud Salud**.
  2. Actívalo para que reciba entrada (al recibir la orden desde la app, la «Entrada del
     atajo» será un texto JSON).
  3. Acción **«Obtener diccionario de la entrada»**.
  4. Acción **«Obtener valor del diccionario»** con la clave `kcal`.
  5. Acción **«Registrar muestra de salud»** → tipo **Energía activa** → valor: el resultado
     anterior → fecha: la actual.
  6. (Opcional) **«Mostrar notificación»**: «Sesión guardada en Salud».
  La primera vez, iOS pedirá permiso para escribir en Salud.

**12. Registro y evolución del peso**
En la pestaña **Progreso** hay una sección **«Mi peso»** para apuntar el peso cada cierto
tiempo y ver la evolución: peso actual, variación desde el primer registro (baja en verde,
sube en naranja) y una **gráfica de línea** con los últimos registros.
- Se guarda un registro por día (`plenitud60_pesos`); volver a apuntar el mismo día
  sustituye el valor. El último peso se sincroniza con el perfil, así la calculadora de
  proteína/IMC usa siempre el peso más reciente. Guardar el peso en el perfil también lo
  añade al histórico.
- Código: `getPesos()`, `addPeso()`, `pintarPeso()`, `graficaPeso()`, `registrarPeso()`.

**13. Marcas personales por ejercicio (supérate a ti mismo)**
Registro **opcional** para intentar superarse en cada ejercicio (independiente del futuro
ranking del grupo, que irá solo por constancia). Cubre los **ejercicios de repeticiones**
(repeticiones) y los **de aguante** (segundos). El **cardio de tiempo** (caminar, marcha,
escaleras, bici) queda fuera: solo constancia, porque el temporizador cuenta una duración
fija y no hay una marca real que superar.
- **Al entrenar (repeticiones):** en la **última serie** (o en los de serie única) aparece un
  contador prerrellenado con lo que hiciste la última vez (o las repeticiones objetivo). Si
  ya tienes récord, se muestra («🏆 Tu récord: N — ¿lo superas hoy?»). El botón **«Terminar
  ejercicio ✓»** guarda la cifra; hay un enlace **«seguir sin apuntar»** para saltarlo.
- **Al entrenar (aguante/segundos):** en el **último lado** del ejercicio aparece el contador
  en segundos (de 5 en 5), prerrellenado con la duración de la dosis. Al terminar (manual o
  cuando el temporizador llega a 0) se guarda automáticamente. Si aguantaste más, súbelo con
  «+» antes de acabar. El flujo sigue siendo manos libres.
- **En Progreso:** sección **«Mis marcas · supérate»** con una tarjeta por ejercicio: récord
  actual, variación desde el primer registro y una **gráfica** de evolución (con un solo
  registro se ve un punto; con dos o más, la línea).
- **Backfill:** al abrir la app por primera vez tras esta mejora, las **sesiones ya hechas**
  se rellenan una sola vez con la dosis objetivo de cada ejercicio (`backfillMarcas()`), para
  que la gráfica arranque con historial. No pisa marcas reales ya apuntadas ese día; se marca
  con `plenitud60_marcas_backfill` para no repetirse.
- Aplica a repeticiones y aguante (`mideMarca()` = `!EJ_CARDIO_TIEMPO.has(id)`). La unidad y
  el valor inicial salen de `unidadMarca()` / `objetivoMarca()` (segundos = `ej.tiempo`;
  repeticiones = mayor número de `REPS_INFO`).
- Código: `getMarcas()`, `setMarcas()`, `addMarca()`, `recordDe()`, `ultimaMarca()`,
  `backfillMarcas()`, `mideMarca()`, `objetivoReps()`, `objetivoMarca()`, `unidadMarca()`,
  `pasoMarca()`, `mStepper()`, `mAdj()`, `finalizarReps()` (reps), `avanzarTiempo()` (guarda
  el aguante), `pintarMarcas()`, `miniGrafica()`.

### 2026-09-23

**14. Ranking de constancia del grupo de amigos («Mi grupo · constancia»)**
Ranking compartido entre amigos que premia **solo la constancia**, nunca la intensidad:
cuenta **un punto por cada día en que la persona se mueve**, haga lo que haga (una rutina
o cinco cuentan igual). No se comparan cargas ni repeticiones («cada uno con su cuerpo»).
- **Qué se muestra** (tarjeta en Progreso, encima de Logros): lista ordenada por **días
  activos en los últimos 28 días** (ventana móvil de 4 semanas; quien empieza tarde o
  vuelve tras un parón puede alcanzar al resto en un mes). Desempate por **racha actual**
  (días seguidos hasta hoy o ayer) y por días de esta semana. Cada fila: medalla o
  posición, avatar, nombre, «✅ semana cumplida» si lleva 3 o más días desde el lunes (si
  no, «N de 3 esta semana»), «🔥 N seguidos» si la racha es de 2 o más, y el número grande
  de días de 28. La fila propia va resaltada con la etiqueta «tú».
- **Acceso sin contraseña**, pensado para mayores de 60: se **crea un grupo** (sale un
  **código de 6 caracteres**, sin letras confusas como O/0 o I/1) o se **entra con un
  código** que te pasa un amigo, indicando nombre y avatar (12 emojis a elegir). El móvil
  guarda un **token secreto** que identifica a la persona. Cada uno tiene además una
  **clave personal de 6 caracteres** (se ve al pie de la tarjeta) para recuperar su cuenta
  en otro móvil: «Ya estaba en un grupo (he cambiado de móvil)».
- Botón **«Invitar»**: comparte (o copia) un texto con el enlace de la app y el código.
  Enlaces al pie: **«Mi nombre»** (nombre y avatar), **«Nombre del grupo»** (cualquiera
  del grupo puede cambiarlo; lo ven todos) y **«Salir»** (borra a la persona y sus días del
  servidor; el historial del móvil no se toca; si el grupo se queda vacío, se borra).
- **Reglas anti-trampas (qué cuenta como día para el grupo):**
  1. Solo cuentan las **rutinas completadas en el reproductor** (pantalla «¡Sesión
     completada!»). El botón **«Marcar como realizado»** de la ficha de un ejercicio y los
     **ejercicios sueltos** hechos en el reproductor siguen valiendo para el historial,
     logros y marcas personales, pero **no suman día en el ranking**.
  2. Debe haber pasado **de verdad al menos el 70 %** del tiempo previsto de la rutina
     (según el reloj, desde que se pulsó «Empezar» hasta terminar; `MIN_TIEMPO_GRUPO`).
     Pulsar «siguiente» a toda prisa no vale. Si se cierra la app a medias y se reanuda, se
     conserva la hora de inicio (`RP.inicio` va en `plenitud60_sesion`).
  La pantalla final lo dice claramente: «👥 Día sumado a tu grupo», «Demasiado rápido para
  contar en el grupo: hacen falta al menos N min» o «Los ejercicios sueltos no cuentan
  para el grupo». La tarjeta del ranking recuerda que es para animarse, no para competir.
- **Sincronización:** al terminar una rutina válida (`contarDiaGrupo()` desde
  `pFinish()`), la fecha de hoy se apunta en `plenitud60_dias_grupo` y en una **cola**
  local, y se sube. Si no hay conexión, se queda en la cola y se reintenta al abrir la app,
  al volver la conexión (evento `online`) y al abrir Progreso. Al unirse a un grupo se
  suben de golpe los días válidos (`diasParaGrupo()`): los de `plenitud60_dias_grupo` más
  los del historial **anteriores** al día en que se abrió por primera vez esta versión
  (`plenitud60_grupo_desde`), que se aceptan tal cual porque entonces no había regla.
  Repetir una fecha no suma (clave primaria persona+fecha en el servidor).
- **Sin conexión** la tarjeta muestra el último ranking guardado (`plenitud60_ranking`)
  con un aviso «Sin conexión · datos del …». Si el servidor responde «Sesión no válida»
  (la persona fue borrada), la app olvida el grupo y vuelve a la pantalla de unirse.
- Código en `index.html`: constantes `SB_URL`, `SB_KEY` (clave *publishable* de Supabase,
  es pública por diseño), `AVATARES`; `sbRpc()` (llama a las funciones del servidor con
  `fetch`, sin librerías); `getGrupo()`/`setGrupo()`, `fechaISO()`, `getCola()`/`setCola()`/
  `encolarDias()`/`sincronizarDias()`, `diasDelHistorial()`, `getDiasGrupo()`,
  `diasParaGrupo()`, `contarDiaGrupo()`; interfaz: `pintarGrupo()`,
  `introGrupo()`, `formGrupo()`, `enviarGrupo()`, `cargarRanking()`, `rankingHTML()`,
  `compartirCodigo()`, `salirGrupo()`, `avataresHTML()`/`elegirAvatar()`/`avatarElegido()`,
  `esc()` (escapa HTML de nombres ajenos).

---

## Datos guardados en el teléfono (localStorage)

| Clave | Contenido |
|-------|-----------|
| `plenitud60_historial` | Ejercicios realizados (con fecha). Incluye la actividad apuntada a mano (`libre:true`, `min`). |
| `plenitud60_perfil` | Altura, peso, edad, sexo, condiciones y equipo disponible. |
| `plenitud60_plan` | Rutina asignada a cada día de la semana. |
| `plenitud60_recuperados` | Días de esta semana ya recuperados. |
| `plenitud60_sesion` | Sesión de ejercicio en curso (para reanudar si se cierra la app). |
| `plenitud60_pesos` | Histórico de peso (para ver la evolución). |
| `plenitud60_marcas` | Marcas personales por ejercicio (repeticiones, para superarse). |
| `plenitud60_niveles` | Nivel de dificultad de cada ejercicio y cuántos «Fácil» seguidos lleva. |
| `plenitud60_progresion` | "0" si se ha apagado el ajuste automático de dificultad. |
| `plenitud60_valoraciones` | Respuestas «Fácil / Bien / Duro» al terminar cada rutina. |
| `plenitud60_tema` | Apariencia elegida: "claro" u "oscuro" (si no existe, sigue el modo del móvil). |
| `plenitud60_copia` | Fecha de la última copia de seguridad guardada (o de la copia recuperada). |
| `plenitud60_copia_aviso` | Hasta cuándo está pospuesto el recordatorio de copia. |
| `plenitud60_inicio` | Primer día de uso (AAAA-MM-DD); antes de él no hay rutinas «pendientes». |
| `plenitud60_resumen_visto` | Lunes de la semana cuyo resumen se cerró. |
| `plenitud60_test` | Tests de forma física: `[{fecha,edad,sexo,r:{silla,brazo,tug,marcha}}]`. |
| `plenitud60_test_aviso` | Hasta cuándo está pospuesto el aviso de repetir el test (ms). |
| `plenitud60_bienvenida` | Fecha en que se vio (o se saltó) la bienvenida de la primera vez. |
| `plenitud60_progreso_tab` | Última pestaña abierta en Progreso (no entra en la copia). |
| `plenitud60_instalar_aviso` | `instalada` o hasta cuándo está pospuesto el aviso de instalar (ms). No entra en la copia. |
| `plenitud60_voz` | Si la voz que anuncia los ejercicios está activada. |
| `plenitud60_grupo` | Grupo del ranking: token secreto, clave personal, código, nombre del grupo, nombre y avatar. |
| `plenitud60_cola_dias` | Fechas (AAAA-MM-DD) pendientes de subir al grupo (se vacía al sincronizar). |
| `plenitud60_ranking` | Último ranking recibido y cuándo (para mostrarlo sin conexión). |
| `plenitud60_dias_grupo` | Días que cuentan para el grupo (rutinas completas con tiempo real). |
| `plenitud60_grupo_desde` | Fecha en que se abrió por primera vez la versión con reglas del grupo. |

---

## Ranking del grupo: servidor (Supabase)

- **Proyecto Supabase:** «Registro de Documentos» (`ogpahgldmeeltqdttkjk`, región
  eu-west-1), reutilizado para no pagar otro proyecto. Todo lo de Plenitud va en el
  **esquema `plenitud`**, separado de las tablas de ese proyecto. URL de la API:
  `https://ogpahgldmeeltqdttkjk.supabase.co`.
- **Tablas** (esquema `plenitud`, **no expuesto** por la API y con RLS activado sin
  políticas: nadie puede leerlas ni escribirlas directamente):
  - `grupos` (`codigo` PK, `nombre`, `creado`).
  - `personas` (`id`, `grupo_codigo`, `nombre`, `avatar`, `token` único, `clave` única,
    `creado`). Al borrar un grupo se borran sus personas.
  - `dias_activos` (`persona_id`, `fecha`; PK conjunta → una fecha no se repite). Al borrar
    una persona se borran sus días.
- **Funciones de la API** (esquema `public`, `security definer`, ejecutables por `anon`).
  Son la única puerta de entrada; la app las llama por `POST
  /rest/v1/rpc/<nombre>` con la clave *publishable* en las cabeceras `apikey` y
  `Authorization: Bearer`:
  - `plenitud_crear_grupo(p_nombre_grupo, p_nombre, p_avatar)` → código, nombre del grupo,
    token y clave.
  - `plenitud_unirse(p_codigo, p_nombre, p_avatar)` → lo mismo. El código se normaliza
    (mayúsculas, sin guiones ni espacios). Máximo 30 personas por grupo.
  - `plenitud_recuperar(p_clave)` → token, nombre, avatar y grupo (cambio de móvil).
  - `plenitud_editar(p_token, p_nombre, p_avatar)`.
  - `plenitud_renombrar_grupo(p_token, p_nombre)` → cambia el nombre del grupo de la
    persona (migración `plenitud_renombrar_grupo`).
  - `plenitud_salir(p_token)` → borra a la persona (y el grupo si queda vacío).
  - `plenitud_subir_dias(p_token, p_fechas date[])` → inserta las fechas que falten
    (ignora fechas futuras o de hace más de 2 años).
  - `plenitud_ranking(p_token, p_hoy)` → JSON con `codigo`, `grupo_nombre` y `personas`
    (`nombre`, `avatar`, `es_yo`, `dias28`, `dias_semana`, `racha`, `dias_total`), ya
    ordenadas. La fecha «hoy» la manda el móvil (`p_hoy`) para que la semana y la racha
    se calculen con su zona horaria.
  - Auxiliares internas en `plenitud`: `codigo_aleatorio(n)`, `normalizar_codigo(t)`,
    `alta_persona(...)`.
- La migración se llama `plenitud_ranking_constancia` (visible en Supabase → Database →
  Migrations). Para probar desde fuera basta `curl` con esas cabeceras.
- **Privacidad:** al servidor solo llegan nombre, avatar y fechas de los días activos.
  Ni ejercicios, ni repeticiones, ni peso, ni perfil.

---

## Despliegue (GitHub → Netlify)

- **Repositorio de GitHub:** https://github.com/Carlosbabiano/Plenitud60
- **Hosting:** Netlify (despliega automáticamente cada vez que se sube un cambio al
  repositorio).

### Cómo subir cambios nuevos
Desde la carpeta del proyecto, tras editar los ficheros:

```bash
git add -A
git commit -m "Descripción del cambio"
git push
```

Al hacer `push`, Netlify detecta el cambio y vuelve a publicar la web en unos segundos.
La primera vez, GitHub pide iniciar sesión a través de Git Credential Manager; después
queda recordado.

### Primera conexión con Netlify (solo una vez)
En Netlify: **Add new site → Import an existing project → GitHub →** elegir el
repositorio `Plenitud60`. Dejar el directorio de publicación en la raíz (no hay que
compilar nada, es HTML plano).
